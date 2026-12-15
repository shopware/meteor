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

function fileSystemWithContrast() {
  const fileSystem = fileSystemWithTokens();
  const resolver = JSON.parse(
    fileSystem.readFile('./tokens/meteor.resolver.json'),
  ) as { modifiers: { theme: { contexts: Record<string, unknown> } } };

  ['light', 'dark'].forEach((name) => {
    resolver.modifiers.theme.contexts[`${name}-contrast`] = [
      { $ref: `${name}.tokens.json` },
      { $ref: `${name}-contrast.tokens.json` },
    ];
  });

  fileSystem.saveFile(
    './tokens/meteor.resolver.json',
    JSON.stringify(resolver),
  );
  fileSystem.saveFile(
    './tokens/primitives.tokens.json',
    JSON.stringify({
      color: {
        neutral: {
          50: color('#fafafa'),
          400: color('#a3a3a3'),
          900: color('#525252'),
          1800: color('#0a0a0a'),
        },
      },
    }),
  );

  const border = (alias: string) => ({
    color: { border: { default: { $value: alias, $type: 'color' } } },
  });
  const withBorder = (name: string, alias: string) => ({
    color: {
      ...(
        JSON.parse(fileSystem.readFile(`./tokens/${name}.tokens.json`)) as {
          color: object;
        }
      ).color,
      ...border(alias).color,
      link: { default: { $value: '{color.border.default}', $type: 'color' } },
    },
  });

  fileSystem.saveFile(
    './tokens/light.tokens.json',
    JSON.stringify(withBorder('light', '{color.neutral.400}')),
  );
  fileSystem.saveFile(
    './tokens/dark.tokens.json',
    JSON.stringify(withBorder('dark', '{color.neutral.50}')),
  );
  // Only the light theme changes in the contrast mode
  fileSystem.saveFile(
    './tokens/light-contrast.tokens.json',
    JSON.stringify(border('{color.neutral.900}')),
  );
  fileSystem.saveFile('./tokens/dark-contrast.tokens.json', JSON.stringify({}));

  return fileSystem;
}

test('creates a CSS file with the tokens the contrast mode changes', () => {
  // GIVEN
  const fileSystem = fileSystemWithContrast();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/contrast.css'))
    .toMatchInlineSnapshot(`
    "@media (prefers-contrast: more) {
      :root:not([data-contrast='no-preference']) {
        --color-border-default: #525252;
        --color-link-default: #525252;
      }

      :root:not([data-contrast='no-preference'])[data-theme='dark'],
      :root:not([data-contrast='no-preference']) [data-theme='dark'] {
        --color-border-default: #fafafa;
        --color-link-default: #fafafa;
      }
    }

    :root[data-contrast='more'],
    [data-contrast='more'] {
      --color-border-default: #525252;
      --color-link-default: #525252;
    }

    [data-theme='dark'][data-contrast='more'],
    [data-contrast='more'] [data-theme='dark'],
    [data-theme='dark'] [data-contrast='more'] {
      --color-border-default: #fafafa;
      --color-link-default: #fafafa;
    }
    "
  `);
});

test('adds the contrast mode to the CSS file with every theme', () => {
  // GIVEN
  const fileSystem = fileSystemWithContrast();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/tokens.css')).toBe(
    [
      fileSystem.readFile('./deliverables/administration/light.css'),
      fileSystem.readFile('./deliverables/administration/dark.css'),
      fileSystem.readFile('./deliverables/contrast.css'),
    ].join('\n'),
  );
});

test('creates no theme file for the contrast mode under the administration path', () => {
  // GIVEN
  const fileSystem = fileSystemWithContrast();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(() =>
    fileSystem.readFile('./deliverables/administration/light-contrast.css'),
  ).toThrowError();
  expect(fileSystem.readFile('./deliverables/administration/light.css'))
    .toMatchInlineSnapshot(`
    ":root {
      --color-elevation-surface-default: #fafafa;
      --color-border-default: #a3a3a3;
      --color-link-default: #a3a3a3;
    }
    "
  `);
});

test('adds the contrast mode to the Tailwind theme', () => {
  // GIVEN
  const fileSystem = fileSystemWithContrast();

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/tailwind-tokens.css'))
    .toMatchInlineSnapshot(`
    "@theme {
      --color-elevation-surface-default: light-dark(#fafafa, #0a0a0a);
      --color-border-default: light-dark(#a3a3a3, #fafafa);
      --color-link-default: light-dark(#a3a3a3, #fafafa);
    }

    :root {
      color-scheme: light;
    }

    [data-theme="dark"] {
      color-scheme: dark;
    }

    @media (prefers-contrast: more) {
      :root:not([data-contrast="no-preference"]) {
        --color-border-default: light-dark(#525252, #fafafa);
        --color-link-default: light-dark(#525252, #fafafa);
      }
    }

    :root[data-contrast="more"],
    [data-contrast="more"] {
      --color-border-default: light-dark(#525252, #fafafa);
      --color-link-default: light-dark(#525252, #fafafa);
    }
    "
  `);
});

test('adds the contrast mode to the Tailwind theme when only one theme has it', () => {
  // GIVEN
  const withBoth = fileSystemWithContrast();
  const withLightOnly = fileSystemWithContrast();
  const resolver = JSON.parse(
    withLightOnly.readFile('./tokens/meteor.resolver.json'),
  ) as { modifiers: { theme: { contexts: Record<string, unknown> } } };
  delete resolver.modifiers.theme.contexts['dark-contrast'];
  withLightOnly.saveFile(
    './tokens/meteor.resolver.json',
    JSON.stringify(resolver),
  );

  // WHEN
  new GenerateDeliverables(withBoth).execute();
  new GenerateDeliverables(withLightOnly).execute();

  // THEN
  expect(withLightOnly.readFile('./deliverables/tailwind-tokens.css')).toBe(
    withBoth.readFile('./deliverables/tailwind-tokens.css'),
  );
});

test('throws when a contrast context has no theme', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens(['light', 'dark', 'sepia-contrast']);
  fileSystem.saveFile(
    './tokens/sepia-contrast.tokens.json',
    JSON.stringify({}),
  );

  // WHEN
  const act = () => new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(act).toThrowError(
    'Failed to generate deliverables; The context "sepia-contrast" has no theme it belongs to.',
  );
});

test('writes shadows to the CSS files and to the Tailwind theme', () => {
  // GIVEN
  const fileSystem = fileSystemWithTokens();
  const withShadow = (name: string, alpha: number) => ({
    ...(JSON.parse(
      fileSystem.readFile(`./tokens/${name}.tokens.json`),
    ) as object),
    shadow: {
      m: {
        $value: {
          color: {
            colorSpace: 'oklch',
            components: [0, 0, 0],
            alpha,
            hex: '#000000',
          },
          offsetX: { value: 0, unit: 'px' },
          offsetY: { value: 1, unit: 'px' },
          blur: { value: 2, unit: 'px' },
          spread: { value: 0, unit: 'px' },
        },
        $type: 'shadow',
      },
    },
  });

  fileSystem.saveFile(
    './tokens/light.tokens.json',
    JSON.stringify(withShadow('light', 0.2)),
  );
  fileSystem.saveFile(
    './tokens/dark.tokens.json',
    JSON.stringify(withShadow('dark', 0.8)),
  );

  // WHEN
  new GenerateDeliverables(fileSystem).execute();

  // THEN
  expect(fileSystem.readFile('./deliverables/tokens.css'))
    .toMatchInlineSnapshot(`
      ":root {
        --color-elevation-surface-default: #fafafa;
        --shadow-m: 0 1px 2px 0 #00000033;
      }

      [data-theme='dark'] {
        --color-elevation-surface-default: #0a0a0a;
        --shadow-m: 0 1px 2px 0 #000000cc;
      }
      "
    `);
  expect(fileSystem.readFile('./deliverables/tailwind-tokens.css')).toContain(
    '--shadow-m: 0 1px 2px 0 light-dark(#00000033, #000000cc);',
  );
});
