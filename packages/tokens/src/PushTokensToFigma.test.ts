import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { server } from '../tests/mocks/node.js';
import { PushTokensToFigma } from './PushTokensToFigma.js';
import { InMemoryFileSystem } from './common/domain/file-system/InMemoryFileSystem.js';
import { HttpClientUsingFetch } from './common/infrastructure/http-client/HttpClientUsingFetch.js';
import { FigmaApi } from './figma/infrastructure/FigmaApi.js';

const API = 'https://api.figma.com/v1/files';
const OLD_PRIMITIVE = `VariableID:${'a'.repeat(40)}/1:1`;

const PRIMITIVES = {
  color: {
    $type: 'color',
    white: {
      $value: { colorSpace: 'oklch', components: [1, 0, 0], hex: '#ffffff' },
    },
    black: {
      $value: { colorSpace: 'oklch', components: [0, 0, 0], hex: '#000000' },
    },
  },
};

function color(alias: string) {
  return { $value: `{${alias}}`, $type: 'color' };
}

function fileSystemWithThemes(
  light: Record<string, unknown>,
  dark: Record<string, unknown>,
) {
  const fileSystem = new InMemoryFileSystem();

  fileSystem.saveFile(
    './tokens/meteor.resolver.json',
    JSON.stringify({
      version: '2025.10',
      sets: {
        primitives: { sources: [{ $ref: 'primitives.tokens.json' }] },
      },
      modifiers: {
        theme: {
          contexts: {
            light: [{ $ref: 'light.tokens.json' }],
            dark: [{ $ref: 'dark.tokens.json' }],
          },
          default: 'light',
        },
      },
      resolutionOrder: [
        { $ref: '#/sets/primitives' },
        { $ref: '#/modifiers/theme' },
      ],
    }),
  );
  fileSystem.saveFile(
    './tokens/primitives.tokens.json',
    JSON.stringify(PRIMITIVES),
  );
  fileSystem.saveFile('./tokens/light.tokens.json', JSON.stringify(light));
  fileSystem.saveFile('./tokens/dark.tokens.json', JSON.stringify(dark));

  return fileSystem;
}

/** A Tokens file with one variable, `color/text/primary`, that points at an old library primitive in both modes. */
function useFigmaFile(onWrite: (body: unknown) => void = () => {}) {
  server.use(
    http.get(`${API}/tokens-key/variables/local`, () =>
      HttpResponse.json({
        status: 200,
        error: false,
        meta: {
          variables: {
            'VariableID:1:1': {
              id: 'VariableID:1:1',
              name: 'color/text/primary',
              key: 'key-1',
              variableCollectionId: 'VariableCollectionId:1:0',
              resolvedType: 'COLOR',
              valuesByMode: {
                '1:0': { type: 'VARIABLE_ALIAS', id: OLD_PRIMITIVE },
                '1:1': { type: 'VARIABLE_ALIAS', id: OLD_PRIMITIVE },
              },
              remote: false,
              description: '',
              hiddenFromPublishing: false,
              scopes: ['ALL_SCOPES'],
            },
          },
          variableCollections: {
            'VariableCollectionId:1:0': {
              id: 'VariableCollectionId:1:0',
              name: 'Tokens',
              key: 'collection-key',
              modes: [
                { modeId: '1:0', name: 'Light mode' },
                { modeId: '1:1', name: 'Dark mode' },
              ],
              defaultModeId: '1:0',
              remote: false,
              hiddenFromPublishing: false,
              variableIds: ['VariableID:1:1'],
            },
          },
        },
      }),
    ),
    http.post(`${API}/tokens-key/variables`, async ({ request }) => {
      onWrite(await request.json());

      return HttpResponse.json({ status: 200, error: false, meta: {} });
    }),
  );
}

function createSubject(
  light: Record<string, unknown>,
  dark: Record<string, unknown>,
) {
  return new PushTokensToFigma(
    fileSystemWithThemes(light, dark),
    new FigmaApi({ apiKey: 'token' }, new HttpClientUsingFetch()),
  );
}

const WHITE = { r: 1, g: 1, b: 1, a: 1 };
const BLACK = { r: 0, g: 0, b: 0, a: 1 };

test('writes the value of the primitive a token points at, for the mode of each theme', async () => {
  // GIVEN
  const writes: unknown[] = [];
  useFigmaFile((body) => writes.push(body));
  const subject = createSubject(
    { color: { text: { primary: color('color.black') } } },
    { color: { text: { primary: color('color.white') } } },
  );

  // WHEN
  const result = await subject.execute({ fileKey: 'tokens-key', apply: true });

  // THEN
  expect(result.applied).toBe(true);
  expect(writes).toStrictEqual([
    {
      variables: [],
      variableModeValues: [
        { variableId: 'VariableID:1:1', modeId: '1:0', value: BLACK },
        { variableId: 'VariableID:1:1', modeId: '1:1', value: WHITE },
      ],
    },
  ]);
});

test('leaves out a theme that has no mode in Figma', async () => {
  // GIVEN
  const writes: unknown[] = [];
  useFigmaFile((body) => writes.push(body));
  const fileSystem = fileSystemWithThemes(
    { color: { text: { primary: color('color.black') } } },
    { color: { text: { primary: color('color.white') } } },
  );
  const resolver = JSON.parse(
    fileSystem.readFile('./tokens/meteor.resolver.json'),
  ) as { modifiers: { theme: { contexts: Record<string, unknown> } } };
  resolver.modifiers.theme.contexts['dark-contrast'] = [
    { $ref: 'dark.tokens.json' },
    { $ref: 'dark-contrast.tokens.json' },
  ];
  fileSystem.saveFile(
    './tokens/meteor.resolver.json',
    JSON.stringify(resolver),
  );
  fileSystem.saveFile(
    './tokens/dark-contrast.tokens.json',
    JSON.stringify({ color: { text: { primary: color('color.black') } } }),
  );
  const subject = new PushTokensToFigma(
    fileSystem,
    new FigmaApi({ apiKey: 'token' }, new HttpClientUsingFetch()),
  );

  // WHEN
  await subject.execute({ fileKey: 'tokens-key', apply: true });

  // THEN
  expect(writes).toStrictEqual([
    {
      variables: [],
      variableModeValues: [
        { variableId: 'VariableID:1:1', modeId: '1:0', value: BLACK },
        { variableId: 'VariableID:1:1', modeId: '1:1', value: WHITE },
      ],
    },
  ]);
});

test('throws when the resolver has no dark theme', async () => {
  // GIVEN
  useFigmaFile();
  const fileSystem = fileSystemWithThemes(
    { color: { text: { primary: color('color.black') } } },
    {},
  );
  const resolver = JSON.parse(
    fileSystem.readFile('./tokens/meteor.resolver.json'),
  ) as { modifiers: { theme: { contexts: Record<string, unknown> } } };
  delete resolver.modifiers.theme.contexts.dark;
  fileSystem.saveFile(
    './tokens/meteor.resolver.json',
    JSON.stringify(resolver),
  );
  const subject = new PushTokensToFigma(
    fileSystem,
    new FigmaApi({ apiKey: 'token' }, new HttpClientUsingFetch()),
  );

  // WHEN
  const act = () => subject.execute({ fileKey: 'tokens-key' });

  // THEN
  await expect(act).rejects.toThrowError(
    'Failed to push the tokens; The resolver needs the themes light and dark.',
  );
});

test('keeps an alias to another semantic token as an alias', async () => {
  // GIVEN
  useFigmaFile();
  const subject = createSubject(
    {
      color: {
        text: {
          primary: color('color.black'),
          default: color('color.text.primary'),
        },
      },
    },
    {
      color: {
        text: {
          primary: color('color.white'),
          default: color('color.text.primary'),
        },
      },
    },
  );

  // WHEN
  const { plan } = await subject.execute({ fileKey: 'tokens-key' });

  // THEN
  const alias = { type: 'VARIABLE_ALIAS', id: 'VariableID:1:1' };
  expect(
    plan
      .toRequests()[0]
      ?.variableModeValues.filter(
        ({ variableId }) => variableId === 'new:color.text.default',
      ),
  ).toStrictEqual([
    { variableId: 'new:color.text.default', modeId: '1:0', value: alias },
    { variableId: 'new:color.text.default', modeId: '1:1', value: alias },
  ]);
});

test('returns the plan without writing to Figma by default', async () => {
  // GIVEN
  const writes: unknown[] = [];
  useFigmaFile((body) => writes.push(body));
  const subject = createSubject(
    { color: { text: { primary: color('color.black') } } },
    { color: { text: { primary: color('color.white') } } },
  );

  // WHEN
  const result = await subject.execute({ fileKey: 'tokens-key' });

  // THEN
  expect(result.applied).toBe(false);
  expect(result.plan.updates.map(({ modes }) => modes)).toStrictEqual([
    ['Light mode', 'Dark mode'],
  ]);
  expect(writes).toStrictEqual([]);
});

test('throws when a token points at something that is neither a token nor a primitive', async () => {
  // GIVEN
  useFigmaFile();
  const subject = createSubject(
    { color: { text: { primary: color('color.brand.1000') } } },
    { color: { text: { primary: color('color.white') } } },
  );

  // WHEN
  const act = subject.execute({ fileKey: 'tokens-key' });

  // THEN
  await expect(act).rejects.toThrowError(
    'Failed to push the tokens; "color.text.primary" points at "color.brand.1000", which is neither a token nor a primitive.',
  );
});

test('throws when a token is missing in one theme', async () => {
  // GIVEN
  useFigmaFile();
  const subject = createSubject(
    { color: { text: { primary: color('color.black') } } },
    {},
  );

  // WHEN
  const act = subject.execute({ fileKey: 'tokens-key' });

  // THEN
  await expect(act).rejects.toThrowError(
    'Failed to push the tokens; "color.text.primary" has no value for "Dark mode".',
  );
});

test('leaves shadows out, because Figma has no variable for them', async () => {
  // GIVEN
  useFigmaFile();
  const shadow = {
    m: {
      $value: {
        color: '{color.black}',
        offsetX: { value: 0, unit: 'px' },
        offsetY: { value: 1, unit: 'px' },
        blur: { value: 2, unit: 'px' },
        spread: { value: 0, unit: 'px' },
      },
      $type: 'shadow',
    },
  };
  const subject = createSubject(
    { color: { text: { primary: color('color.black') } }, shadow },
    { color: { text: { primary: color('color.white') } }, shadow },
  );

  // WHEN
  const result = await subject.execute({ fileKey: 'tokens-key' });

  // THEN
  expect(JSON.stringify(result.plan.toRequests())).not.toContain('shadow');
});
