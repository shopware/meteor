import { expect, test } from 'vitest';
import { GenerateDeliverables } from './GenerateDeliverables.js';
import { InMemoryFileSystem } from './common/domain/file-system/InMemoryFileSystem.js';

function fileSystemWithDictionaries() {
  const fileSystem = new InMemoryFileSystem();

  fileSystem.saveFile(
    './dictionaries/foundation/primitives.tokens.json',
    JSON.stringify({
      color: {
        neutral: {
          50: { $value: '#fafafa', $type: 'color' },
          1800: { $value: '#0a0a0a', $type: 'color' },
        },
      },
    }),
  );
  fileSystem.saveFile(
    './dictionaries/administration/light.tokens.json',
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
    './dictionaries/administration/dark.tokens.json',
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

test('creates the CSS files from the dictionaries on disk', () => {
  // GIVEN
  const fileSystem = fileSystemWithDictionaries();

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

test('creates the Tailwind files from the dictionaries on disk', () => {
  // GIVEN
  const fileSystem = fileSystemWithDictionaries();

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
  expect(fileSystem.readFile('./deliverables/tailwind-administration.css'))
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
});
