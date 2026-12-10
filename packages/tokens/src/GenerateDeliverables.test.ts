import { expect, test } from 'vitest';
import { GenerateDeliverables } from './GenerateDeliverables.js';
import { InMemoryFileSystem } from './common/domain/file-system/InMemoryFileSystem.js';

const color = (hex: string) => ({
  $value: { colorSpace: 'oklch', components: [0, 0, 0], hex },
  $type: 'color',
});

function fileSystemWithTokens(contexts = ['light', 'dark']) {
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
          contexts: Object.fromEntries(
            contexts.map((name) => [name, [{ $ref: `${name}.tokens.json` }]]),
          ),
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
    JSON.stringify({
      color: {
        neutral: {
          50: color('#fafafa'),
          1800: color('#0a0a0a'),
        },
      },
    }),
  );
  fileSystem.saveFile(
    './tokens/light.tokens.json',
    JSON.stringify({
      color: {
        elevation: {
          surface: {
            default: { $value: '{color.neutral.50}', $type: 'color' },
          },
        },
      },
    }),
  );
  fileSystem.saveFile(
    './tokens/dark.tokens.json',
    JSON.stringify({
      color: {
        elevation: {
          surface: {
            default: { $value: '{color.neutral.1800}', $type: 'color' },
          },
        },
      },
    }),
  );

  return fileSystem;
}

test('creates the CSS file of the primitives', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/foundation/primitives.css'))
    .toMatchInlineSnapshot(`
      ":root {
        --color-neutral-50: #fafafa;
        --color-neutral-1800: #0a0a0a;
      }
      "
    `);
});

test('creates one CSS file with every theme', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/tokens.css'))
    .toMatchInlineSnapshot(`
      ":root {
        --color-elevation-surface-default: #fafafa;
      }

      [data-theme='dark'] {
        --color-elevation-surface-default: #0a0a0a;
      }
      "
    `);
});

test('creates one CSS file per theme under the administration path', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/administration/light.css'))
    .toMatchInlineSnapshot(`
      ":root {
        --color-elevation-surface-default: #fafafa;
      }
      "
    `);
  expect(fileSystem.readFile('./deliverables/administration/dark.css'))
    .toMatchInlineSnapshot(`
      "[data-theme='dark'] {
        --color-elevation-surface-default: #0a0a0a;
      }
      "
    `);
});

test('creates the Tailwind file of the primitives', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/tailwind.css'))
    .toMatchInlineSnapshot(`
      "@theme {
        --color-neutral-50: #fafafa;
        --color-neutral-1800: #0a0a0a;
      }
      "
    `);
});

test('creates the Tailwind theme under the new and the administration path', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/tailwind-tokens.css'))
    .toMatchInlineSnapshot(`
      "@theme {
        --color-elevation-surface-default: light-dark(#fafafa, #0a0a0a);
      }

      :root {
        color-scheme: light;
      }

      [data-theme="dark"] {
        color-scheme: dark;
      }
      "
    `);
  expect(
    fileSystem.readFile('./deliverables/tailwind-administration.css'),
  ).toBe(fileSystem.readFile('./deliverables/tailwind-tokens.css'));
});

test('throws when the resolver has no dark context for the Tailwind theme', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens(['light']);

  // WHEN
  const act = () => new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(act).toThrowError(
    'Failed to generate deliverables; The Tailwind theme needs a "dark" context in the resolver.',
  );
});
