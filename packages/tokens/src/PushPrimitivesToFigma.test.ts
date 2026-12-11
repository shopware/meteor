import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { server } from '../tests/mocks/node.js';
import { PushPrimitivesToFigma } from './PushPrimitivesToFigma.js';
import { InMemoryFileSystem } from './common/domain/file-system/InMemoryFileSystem.js';
import { HttpClientUsingFetch } from './common/infrastructure/http-client/HttpClientUsingFetch.js';
import { FigmaApi } from './figma/infrastructure/FigmaApi.js';

const FILE_URL = 'https://api.figma.com/v1/files/file-key/variables';

function fileSystemWithTokens(primitives: Record<string, unknown>) {
  const fileSystem = new InMemoryFileSystem();

  fileSystem.saveFile(
    './tokens/meteor.resolver.json',
    JSON.stringify({
      version: '2025.10',
      sets: {
        primitives: { sources: [{ $ref: 'primitives.tokens.json' }] },
      },
      resolutionOrder: [{ $ref: '#/sets/primitives' }],
    }),
  );
  fileSystem.saveFile(
    './tokens/primitives.tokens.json',
    JSON.stringify(primitives),
  );

  return fileSystem;
}

const TOKENS = {
  color: {
    white: {
      $value: { colorSpace: 'oklch', components: [1, 0, 0], hex: '#ffffff' },
      $type: 'color',
    },
  },
  scale: {
    size: {
      16: { $value: { value: 16, unit: 'px' }, $type: 'dimension' },
    },
  },
};

/** A file whose collection holds one variable, `scale/size/16`. */
function useFigmaFile(onWrite: (body: unknown) => void = () => {}) {
  server.use(
    http.get(`${FILE_URL}/local`, () =>
      HttpResponse.json({
        status: 200,
        error: false,
        meta: {
          variables: {
            'VariableID:1:1': {
              id: 'VariableID:1:1',
              name: 'scale/size/16',
              key: 'key-1',
              variableCollectionId: 'VariableCollectionId:1:0',
              resolvedType: 'FLOAT',
              valuesByMode: { '1:0': 16 },
              remote: false,
              description: '',
              hiddenFromPublishing: false,
              scopes: ['ALL_SCOPES'],
            },
          },
          variableCollections: {
            'VariableCollectionId:1:0': {
              id: 'VariableCollectionId:1:0',
              name: 'Primitives',
              key: 'collection-key',
              modes: [{ modeId: '1:0', name: 'Value' }],
              defaultModeId: '1:0',
              remote: false,
              hiddenFromPublishing: false,
              variableIds: ['VariableID:1:1'],
            },
          },
        },
      }),
    ),
    http.post(FILE_URL, async ({ request }) => {
      onWrite(await request.json());

      return HttpResponse.json({
        status: 200,
        error: false,
        meta: { tempIdToRealId: {} },
      });
    }),
  );
}

function createSubject(primitives: Record<string, unknown> = TOKENS) {
  return new PushPrimitivesToFigma(
    fileSystemWithTokens(primitives),
    new FigmaApi({ apiKey: 'token' }, new HttpClientUsingFetch()),
  );
}

test('returns the plan without writing to Figma by default', async () => {
  // GIVEN
  const writes: unknown[] = [];
  useFigmaFile((body) => writes.push(body));

  // WHEN
  const result = await createSubject().execute({ fileKey: 'file-key' });

  // THEN
  expect(result.applied).toBe(false);
  expect(result.plan.creates.map((token) => token.path)).toStrictEqual([
    'color.white',
  ]);
  expect(writes).toStrictEqual([]);
});

test('writes the changes to Figma when asked to apply them', async () => {
  // GIVEN
  const writes: unknown[] = [];
  useFigmaFile((body) => writes.push(body));

  // WHEN
  const result = await createSubject().execute({
    fileKey: 'file-key',
    apply: true,
  });

  // THEN
  expect(result.applied).toBe(true);
  expect(writes).toStrictEqual([
    {
      variables: [
        {
          action: 'CREATE',
          id: 'new:color.white',
          name: 'color/white',
          variableCollectionId: 'VariableCollectionId:1:0',
          resolvedType: 'COLOR',
          description: '',
          hiddenFromPublishing: false,
        },
      ],
      variableModeValues: [
        {
          variableId: 'new:color.white',
          modeId: '1:0',
          value: { r: 1, g: 1, b: 1, a: 1 },
        },
      ],
    },
  ]);
});

test('does not write to Figma when there is nothing to change', async () => {
  // GIVEN
  const writes: unknown[] = [];
  useFigmaFile((body) => writes.push(body));

  // WHEN
  const result = await createSubject({ scale: TOKENS.scale }).execute({
    fileKey: 'file-key',
    apply: true,
  });

  // THEN
  expect(result.applied).toBe(false);
  expect(writes).toStrictEqual([]);
});

test('hides a deprecated token from publishing and notes the deprecation in its description', async () => {
  // GIVEN
  useFigmaFile();
  const subject = createSubject({
    scale: {
      size: {
        16: {
          $value: { value: 16, unit: 'px' },
          $type: 'dimension',
          $deprecated: 'Please use `scale/size/20` instead.',
        },
      },
    },
  });

  // WHEN
  const { plan } = await subject.execute({ fileKey: 'file-key' });

  // THEN
  expect(plan.toRequests()[0]?.variables).toStrictEqual([
    {
      action: 'UPDATE',
      id: 'VariableID:1:1',
      description: 'Deprecated: Please use `scale/size/20` instead.',
      hiddenFromPublishing: true,
    },
  ]);
});

test('says what Figma answered when it rejects the changes', async () => {
  // GIVEN
  useFigmaFile();
  server.use(
    http.post(FILE_URL, () =>
      HttpResponse.json(
        { status: 403, error: true, message: 'Invalid scope' },
        { status: 403 },
      ),
    ),
  );

  // WHEN
  const act = createSubject().execute({ fileKey: 'file-key', apply: true });

  // THEN
  await expect(act).rejects.toThrowError(
    /^Failed to write the variables to Figma: 403 .*Invalid scope/,
  );
});

test('throws for a token type that Figma does not know', async () => {
  // GIVEN
  useFigmaFile();
  const subject = createSubject({
    duration: { fast: { $value: 100, $type: 'duration' } },
  });

  // WHEN
  const act = subject.execute({ fileKey: 'file-key' });

  // THEN
  await expect(act).rejects.toThrowError(
    'Failed to push the primitives; The type "duration" of "duration.fast" has no counterpart in Figma.',
  );
});
