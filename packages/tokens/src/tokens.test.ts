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
const dictionaries = {
  light: readDictionary('light.tokens.json'),
  dark: readDictionary('dark.tokens.json'),
};
const themes = {
  light: dictionaries.light.flat(),
  dark: dictionaries.dark.flat(),
};

type Theme = keyof typeof themes;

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
];

function statusPairs(group: 'text' | 'icon', names: string[]) {
  return names.flatMap((role) =>
    combine(
      states.map((state) => `color.${group}.${role}.${state}`),
      [...neutralFills, `color.background.${role}.default`],
    ),
  );
}

// Brand text in light inherits the exception of brand 1000.
const rolesBelowTextMinimum: Record<Theme, string[]> = {
  light: ['brand'],
  dark: [],
};

describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
  const tokens = themes[theme];
  const relaxed = rolesBelowTextMinimum[theme];
  const strict = roles.filter((role) => !relaxed.includes(role));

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

  test('holds 4.5:1 for status text on every neutral fill and on its own background', () => {
    const pairs = statusPairs('text', strict);

    expect(belowMinimum(pairs, TEXT, tokens)).toStrictEqual([]);
  });

  test('keeps status text with a known exception above 3.9:1', () => {
    const pairs = statusPairs('text', relaxed);

    expect(belowMinimum(pairs, 3.9, tokens)).toStrictEqual([]);
  });

  test('holds 3:1 for icons on every neutral fill and on their own background', () => {
    const pairs = [
      ...combine(
        ['color.icon.primary.default', 'color.icon.secondary.default'],
        [...neutralFills, ...statusBackgrounds],
      ),
      ...statusPairs('icon', roles),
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
});

describe('themes', () => {
  test('define the same tokens in the same order', () => {
    expect(Object.keys(themes.dark)).toStrictEqual(Object.keys(themes.light));
  });

  test('describe every token the same way', () => {
    expect(descriptions(dictionaries.dark.value)).toStrictEqual(
      descriptions(dictionaries.light.value),
    );
  });
});
