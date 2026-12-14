import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Color } from './dictionary/domain/Color.js';
import { Dictionary } from './dictionary/domain/Dictionary.js';
import { contrastRatio } from './dictionary/domain/contrast.js';

const TEXT = 4.5;
const GRAPHIC = 3;

type Tokens = Record<string, string | number>;
type Pair = { foreground: string; background: string };

function readFile(name: string) {
  return readFileSync(new URL(`../tokens/${name}`, import.meta.url), 'utf8');
}

function readDictionary(name: string) {
  return Dictionary.fromDesignTokens(readFile(name));
}

const primitives = readDictionary('primitives.tokens.json').flat();
const overrides = {
  'light-contrast': readDictionary('light-contrast.tokens.json'),
  'dark-contrast': readDictionary('dark-contrast.tokens.json'),
};
const light = readDictionary('light.tokens.json');
const dark = readDictionary('dark.tokens.json');
const dictionaries = {
  light,
  dark,
  'light-contrast': Dictionary.merge(light, overrides['light-contrast']),
  'dark-contrast': Dictionary.merge(dark, overrides['dark-contrast']),
};
const themes = {
  light: dictionaries.light.flat(),
  dark: dictionaries.dark.flat(),
  'light-contrast': dictionaries['light-contrast'].flat(),
  'dark-contrast': dictionaries['dark-contrast'].flat(),
};

type Theme = keyof typeof themes;
type ContrastTheme = keyof typeof overrides;

const contrastThemes: Record<ContrastTheme, 'light' | 'dark'> = {
  'light-contrast': 'light',
  'dark-contrast': 'dark',
};

const isContrastTheme = (theme: Theme): theme is ContrastTheme =>
  theme in contrastThemes;

function resolve(token: string, tokens: Tokens): string {
  const value = tokens[token] ?? primitives[token];

  if (typeof value !== 'string') {
    throw new Error(`Failed to resolve "${token}"; It does not hold a color.`);
  }

  const alias = /^\{(.+)\}$/.exec(value)?.[1];

  return alias ? resolve(alias, tokens) : value;
}

/** Returns every pair below the minimum with its ratio, so a failing test names them. */
function belowMinimum(pairs: Pair[], minimum: number, tokens: Tokens = {}) {
  return pairs
    .map(({ foreground, background }) => ({
      pair: `${foreground} on ${background}`,
      ratio: contrastRatio(
        resolve(foreground, tokens),
        resolve(background, tokens),
      ),
    }))
    .filter(({ ratio }) => ratio < minimum)
    .map(({ pair, ratio }) => `${pair}: ${ratio.toFixed(2)}`);
}

function combine(foregrounds: string[], backgrounds: string[]): Pair[] {
  return foregrounds.flatMap((foreground) =>
    backgrounds.map((background) => ({ foreground, background })),
  );
}

/** The description of every token, or its deprecation note when it is deprecated. */
function descriptions(input: unknown, path = ''): Record<string, unknown> {
  if (typeof input !== 'object' || input === null) return {};

  const node = input as Record<string, unknown>;
  if ('$value' in node) {
    return { [path]: node.$description ?? node.$deprecated };
  }

  return Object.entries(node).reduce(
    (accumulator, [key, value]) => ({
      ...accumulator,
      ...descriptions(value, path ? `${path}.${key}` : key),
    }),
    {},
  );
}

type ColorValue = {
  colorSpace: string;
  components: [number, number, number];
  alpha?: number;
  hex: string;
};

/** Every color that a file holds as a value of its own, not as an alias. */
function colorValues(input: unknown, path = ''): [string, ColorValue][] {
  if (typeof input !== 'object' || input === null) return [];

  const node = input as Record<string, unknown>;
  if ('colorSpace' in node) return [[path, node as ColorValue]];

  return Object.entries(node).flatMap(([key, value]) =>
    colorValues(value, key === '$value' ? path : `${path}.${key}`),
  );
}

describe.each([
  'primitives.tokens.json',
  'light.tokens.json',
  'dark.tokens.json',
  'light-contrast.tokens.json',
  'dark-contrast.tokens.json',
])('%s', (name) => {
  const colors = colorValues(JSON.parse(readFile(name)));

  test('stores every color as OKLCH', () => {
    const others = colors
      .filter(([, color]) => color.colorSpace !== 'oklch')
      .map(([token]) => token);

    expect(others).toStrictEqual([]);
  });

  test('stores a hex value that matches the OKLCH components', () => {
    const mismatches = colors
      .map(([token, { components, hex }]) => ({
        token,
        hex,
        converted: Color.fromOklch(...components).toHex(),
      }))
      .filter(({ hex, converted }) => hex !== converted)
      .map(
        ({ token, hex, converted }) =>
          `${token}: ${hex} is stored, the components give ${converted}`,
      );

    expect(mismatches).toStrictEqual([]);
  });
});

const palettes = Object.keys(primitives)
  .filter((token) => /^color\.[a-z]+\.1000$/.test(token))
  .map((token) => token.split('.')[1] as string);

const step = (names: string[], value: number | string) =>
  names.map((name) => `color.${name}.${value}`);

// Brand 1000 is set by hand and is lighter than the 1000 of the generated palettes.
const withoutBrand = palettes.filter((palette) => palette !== 'brand');

describe('palettes', () => {
  test('holds 4.5:1 for every 1000 on every 200, except brand', () => {
    const pairs = combine(step(withoutBrand, 1000), step(palettes, 200));

    expect(belowMinimum(pairs, TEXT)).toStrictEqual([]);
  });

  test('holds 4.5:1 for every 1000 on white and neutral 50 to 200, except brand', () => {
    const pairs = combine(step(withoutBrand, 1000), [
      'color.white',
      ...step(['neutral'], 50),
      ...step(['neutral'], 100),
      ...step(['neutral'], 200),
    ]);

    expect(belowMinimum(pairs, TEXT)).toStrictEqual([]);
  });

  test('keeps brand 1000 above 3.9:1 on every 200', () => {
    const pairs = combine(step(['brand'], 1000), step(palettes, 200));

    expect(belowMinimum(pairs, 3.9)).toStrictEqual([]);
  });

  test('holds 4.5:1 for white on every 1000', () => {
    const pairs = combine(['color.white'], step(palettes, 1000));

    expect(belowMinimum(pairs, TEXT)).toStrictEqual([]);
  });

  test('holds 4.5:1 for every 800 on every 1600 and on neutral 1600 to 1900', () => {
    const pairs = combine(step(palettes, 800), [
      ...step(palettes, 1600),
      ...[1700, 1800, 1900].flatMap((value) => step(['neutral'], value)),
    ]);

    expect(belowMinimum(pairs, TEXT)).toStrictEqual([]);
  });

  test('holds 4.5:1 for every 700 on every 1500', () => {
    const pairs = combine(step(palettes, 700), step(palettes, 1500));

    expect(belowMinimum(pairs, TEXT)).toStrictEqual([]);
  });

  test('holds 4.5:1 for every 700 on neutral 1400 to 1900', () => {
    const pairs = combine(
      step(palettes, 700),
      [1400, 1500, 1600, 1700, 1800, 1900].flatMap((value) =>
        step(['neutral'], value),
      ),
    );

    expect(belowMinimum(pairs, TEXT)).toStrictEqual([]);
  });
});

const roles = ['brand', 'critical', 'attention', 'positive', 'accent'];
const states = ['default', 'hover', 'pressed'];

const neutralFills = [
  'color.elevation.surface.default',
  'color.elevation.surface.sunken',
  'color.elevation.surface.raised',
  'color.background.primary.default',
  'color.background.secondary.default',
  'color.background.tertiary.default',
  'color.interaction.secondary.default',
  'color.interaction.secondary.hover',
  'color.interaction.secondary.pressed',
];

const statusBackgrounds = roles.map(
  (role) => `color.background.${role}.default`,
);

const neutralText = [
  'color.text.primary.default',
  'color.text.primary.hover',
  'color.text.primary.pressed',
  'color.text.secondary.default',
  'color.text.secondary.hover',
  'color.text.secondary.pressed',
];

const neutralIcons = ['primary', 'secondary'].flatMap((name) =>
  states.map((state) => `color.icon.${name}.${state}`),
);

function statusPairs(group: 'text' | 'icon', names: string[]) {
  return names.flatMap((role) =>
    combine(
      states.map((state) => `color.${group}.${role}.${state}`),
      [...neutralFills, `color.background.${role}.default`],
    ),
  );
}

// A hovered or pressed status background takes the text and icon of the same state.
function sameStatePairs(group: 'text' | 'icon', names: string[]) {
  return names.flatMap((role) =>
    states.map((state) => ({
      foreground: `color.${group}.${role}.${state}`,
      background: `color.background.${role}.${state}`,
    })),
  );
}

// The same rule for neutral text and icons on a status background.
function neutralSameStatePairs(group: 'text' | 'icon') {
  return ['primary', 'secondary'].flatMap((name) =>
    roles.flatMap((role) =>
      states.map((state) => ({
        foreground: `color.${group}.${name}.${state}`,
        background: `color.background.${role}.${state}`,
      })),
    ),
  );
}

const darkestFills = [
  'color.elevation.surface.default',
  'color.elevation.surface.sunken',
  'color.elevation.surface.raised',
  'color.background.primary.default',
  'color.interaction.secondary.default',
];

/** The pairs of status text that hold 4.5:1, and the ones with a lower, documented floor. */
function statusTextPairs(theme: Theme) {
  const pairs = [
    ...statusPairs('text', roles),
    ...sameStatePairs('text', roles),
  ];

  // Brand text in light inherits the exception of brand 1000.
  // Dark status text is step 800, because the step that holds 4.5:1 on every fill looks too bright.
  // It holds 4.5:1 on the surfaces and the primary fills.
  // The contrast themes have no exception.
  const isStrict = ({ foreground, background }: Pair) => {
    if (isContrastTheme(theme)) return true;

    return theme === 'light'
      ? !foreground.startsWith('color.text.brand.')
      : darkestFills.includes(background);
  };

  return {
    strict: pairs.filter(isStrict),
    relaxed: pairs.filter((pair) => !isStrict(pair)),
    floor: theme === 'light' ? 3.9 : 3.6,
  };
}

describe.each(['light', 'dark', 'light-contrast', 'dark-contrast'] as const)(
  '%s theme',
  (theme) => {
    const tokens = themes[theme];
    const statusText = statusTextPairs(theme);

    test('holds 4.5:1 for neutral text on every neutral fill', () => {
      const pairs = combine(neutralText, neutralFills);

      expect(belowMinimum(pairs, TEXT, tokens)).toStrictEqual([]);
    });

    test('holds 4.5:1 for neutral text on every status background', () => {
      const pairs = combine(
        ['color.text.primary.default', 'color.text.secondary.default'],
        statusBackgrounds,
      );

      expect(belowMinimum(pairs, TEXT, tokens)).toStrictEqual([]);
    });

    test('holds 4.5:1 for primary text on every state of a status background', () => {
      const pairs = combine(
        ['color.text.primary.default'],
        roles.flatMap((role) =>
          states.map((state) => `color.background.${role}.${state}`),
        ),
      );

      expect(belowMinimum(pairs, TEXT, tokens)).toStrictEqual([]);
    });

    test('holds 4.5:1 for neutral text on the status background of the same state', () => {
      expect(
        belowMinimum(neutralSameStatePairs('text'), TEXT, tokens),
      ).toStrictEqual([]);
    });

    test('holds 3:1 for neutral icons on the status background of the same state', () => {
      expect(
        belowMinimum(neutralSameStatePairs('icon'), GRAPHIC, tokens),
      ).toStrictEqual([]);
    });

    test('holds 4.5:1 for status text where the theme promises it', () => {
      expect(statusText.strict).not.toHaveLength(0);
      expect(belowMinimum(statusText.strict, TEXT, tokens)).toStrictEqual([]);
    });

    test('keeps the other status text above its documented floor', () => {
      expect(
        belowMinimum(statusText.relaxed, statusText.floor, tokens),
      ).toStrictEqual([]);
    });

    // Components draw the focus ring with the brand border.
    test('holds 3:1 for status borders on every neutral fill', () => {
      const pairs = combine(
        roles.map((role) => `color.border.${role}.default`),
        neutralFills,
      );

      expect(belowMinimum(pairs, GRAPHIC, tokens)).toStrictEqual([]);
    });

    test('holds 3:1 for icons on every neutral fill and on their own background', () => {
      const pairs = [
        ...combine(
          ['color.icon.primary.default', 'color.icon.secondary.default'],
          [...neutralFills, ...statusBackgrounds],
        ),
        ...combine(neutralIcons, neutralFills),
        ...statusPairs('icon', roles),
        ...sameStatePairs('icon', roles),
      ];

      expect(belowMinimum(pairs, GRAPHIC, tokens)).toStrictEqual([]);
    });

    test('holds 4.5:1 for white on every solid fill', () => {
      const pairs = combine(
        ['color.static.white'],
        ['primary', 'critical', 'attention', 'positive', 'accent'].flatMap(
          (role) => states.map((state) => `color.interaction.${role}.${state}`),
        ),
      );

      expect(belowMinimum(pairs, TEXT, tokens)).toStrictEqual([]);
    });

    test('holds 3:1 for inverse icons on the floating surface', () => {
      const pairs = combine(
        [
          'color.icon.primary.inverse',
          'color.icon.secondary.inverse',
          ...roles.map((role) => `color.icon.${role}.inverse`),
        ],
        ['color.elevation.floating.default'],
      );

      expect(belowMinimum(pairs, GRAPHIC, tokens)).toStrictEqual([]);
    });

    test('holds 4.5:1 for inverse text on the floating surface', () => {
      const pairs = combine(
        [
          'color.text.primary.inverse',
          'color.text.secondary.inverse',
          ...roles.map((role) => `color.text.${role}.inverse`),
        ],
        ['color.elevation.floating.default'],
      );

      expect(belowMinimum(pairs, TEXT, tokens)).toStrictEqual([]);
    });

    test('holds a literal value only for colors with transparency', () => {
      const literals = Object.entries(tokens)
        .filter(([token]) => token.startsWith('color.'))
        .filter(([, value]) => !/^\{.+\}$/.test(String(value)))
        .map(([token]) => token);

      expect(literals).toStrictEqual([
        'color.elevation.backdrop.default',
        'color.elevation.shadow.default',
      ]);
    });

    test('resolves every color token to a hex value', () => {
      const colors = Object.keys(tokens)
        .filter((token) => token.startsWith('color.'))
        .map((token) => resolve(token, tokens));

      expect(
        colors.filter((color) => !/^#[0-9a-f]{6,8}$/.test(color)),
      ).toStrictEqual([]);
    });

    test('describes every token or says why it is deprecated', () => {
      const missing = Object.entries(descriptions(dictionaries[theme].value))
        .filter(([, description]) => !description)
        .map(([token]) => token);

      expect(missing).toStrictEqual([]);
    });
  },
);

describe.each(['light-contrast', 'dark-contrast'] as const)(
  '%s theme',
  (theme) => {
    const tokens = themes[theme];
    const base = themes[contrastThemes[theme]];
    const changed = overrides[theme].flat();

    // The pressed fill of the secondary button is left out: it is the inside of the
    // button, and its border is measured against the fill around it.
    const fillsAroundControls = neutralFills.filter(
      (fill) => fill !== 'color.interaction.secondary.pressed',
    );

    test('holds 3:1 for the border of form controls on every fill around them', () => {
      const pairs = combine(
        ['color.border.primary.default'],
        fillsAroundControls,
      );

      expect(belowMinimum(pairs, GRAPHIC, tokens)).toStrictEqual([]);
    });

    test('uses the weakest step that holds 3:1 for the border of form controls', () => {
      const [, palette, value] = String(tokens['color.border.primary.default'])
        .slice(1, -1)
        .split('.');
      const steps = Object.keys(primitives)
        .filter((token) => token.startsWith(`color.${palette}.`))
        .map((token) => Number(token.split('.')[2]))
        .sort((a, b) => a - b);
      const index = steps.indexOf(Number(value));
      // Towards the surface: lighter in light, darker in dark
      const weaker =
        steps[index + (contrastThemes[theme] === 'light' ? -1 : 1)];

      const pairs = fillsAroundControls.map((background) => ({
        foreground: `color.${palette}.${weaker}`,
        background,
      }));

      expect(belowMinimum(pairs, GRAPHIC, tokens)).not.toStrictEqual([]);
    });

    // The decorative border gets stronger, and stays weaker than the border of form controls.
    test('puts the secondary border between its default and the primary border', () => {
      const onSurface = (token: string, from: Tokens) =>
        contrastRatio(
          resolve(token, from),
          resolve('color.elevation.surface.default', from),
        );
      const secondary = onSurface('color.border.secondary.default', tokens);

      expect(secondary).toBeGreaterThan(
        onSurface('color.border.secondary.default', base),
      );
      expect(secondary).toBeLessThan(
        onSurface('color.border.primary.default', tokens),
      );
    });

    test('changes only tokens that the theme has', () => {
      const unknown = Object.keys(changed).filter((token) => !(token in base));

      expect(unknown).toStrictEqual([]);
    });

    test('gives every token it names another value than the theme', () => {
      const same = Object.entries(changed)
        .filter(([token, value]) => base[token] === value)
        .map(([token]) => token);

      expect(Object.keys(changed)).not.toHaveLength(0);
      expect(same).toStrictEqual([]);
    });

    test('keeps the description of every token it changes', () => {
      const ofTheme = descriptions(dictionaries[contrastThemes[theme]].value);

      expect(descriptions(overrides[theme].value)).toStrictEqual(
        Object.fromEntries(
          Object.keys(changed).map((token) => [token, ofTheme[token]]),
        ),
      );
    });
  },
);

describe('themes', () => {
  test('define the same tokens in the same order', () => {
    const tokensOfLight = Object.keys(themes.light);

    expect(Object.keys(themes.dark)).toStrictEqual(tokensOfLight);
    expect(Object.keys(themes['light-contrast'])).toStrictEqual(tokensOfLight);
    expect(Object.keys(themes['dark-contrast'])).toStrictEqual(tokensOfLight);
  });

  test('describe every token the same way', () => {
    expect(descriptions(dictionaries.dark.value)).toStrictEqual(
      descriptions(dictionaries.light.value),
    );
  });
});

type ShadowLayer = {
  color: ColorValue | string;
  offsetX: unknown;
  offsetY: unknown;
  blur: unknown;
  spread: unknown;
};
type ShadowToken = { $value: ShadowLayer[] | ShadowLayer | string };

function shadows(name: string) {
  return (JSON.parse(readFile(name)) as { shadow: Record<string, ShadowToken> })
    .shadow;
}

describe('shadows', () => {
  const sizes = ['xs', 's', 'm', 'l', 'xl', '2xl'];
  const ofLight = shadows('light.tokens.json');
  const ofDark = shadows('dark.tokens.json');

  const layers = (tokens: Record<string, ShadowToken>, size: string) =>
    tokens[size]?.$value as ShadowLayer[];
  const withoutColor = (items: ShadowLayer[]) =>
    items.map((layer) => ({ ...layer, color: undefined }));
  const alphas = (items: ShadowLayer[]) =>
    items.map((layer) => (layer.color as ColorValue).alpha ?? 1);

  test('build every size from the size below it and one more layer', () => {
    const largest = layers(ofLight, '2xl');

    expect(largest).toHaveLength(sizes.length);
    expect(sizes.map((size) => layers(ofLight, size))).toStrictEqual(
      sizes.map((_, index) => largest.slice(0, index + 1)),
    );
  });

  test('use the same layers in dark, four times as strong', () => {
    sizes.forEach((size) => {
      expect(withoutColor(layers(ofDark, size))).toStrictEqual(
        withoutColor(layers(ofLight, size)),
      );
      expect(alphas(layers(ofDark, size))).toStrictEqual(
        alphas(layers(ofLight, size)).map(
          (alpha) => Math.round(alpha * 4 * 1000) / 1000,
        ),
      );
    });
  });

  test.each(['light', 'dark'] as const)(
    'point every role at a size in %s',
    (theme) => {
      const roles = Object.entries(themes[theme])
        .filter(([token]) => token.startsWith('shadow.'))
        .filter(
          ([token]) =>
            !sizes.includes(token.replace('shadow.', '')) &&
            token !== 'shadow.ring',
        );

      expect(Object.fromEntries(roles)).toStrictEqual({
        'shadow.card': '{shadow.m}',
        'shadow.card-hover': '{shadow.l}',
        'shadow.popover': '{shadow.l}',
        'shadow.modal': '{shadow.2xl}',
        'shadow.dragged': '{shadow.xl}',
      });
    },
  );

  test('draw the ring as a translucent hairline in light only', () => {
    const border = '0 0 0 1px {color.border.secondary.default}';

    expect(themes.light['shadow.ring']).toBe('0 0 0 0.5px #04040417');
    expect(themes.dark['shadow.ring']).toBe(border);
    expect(themes['light-contrast']['shadow.ring']).toBe(border);
    expect(themes['dark-contrast']['shadow.ring']).toBe(border);
  });
});
