import { expect, test } from 'vitest';
import { Resolver } from './Resolver.js';

function resolverFile(overrides: Record<string, unknown> = {}) {
  return JSON.stringify({
    version: '2025.10',
    sets: {
      primitives: { sources: [{ $ref: 'primitives.tokens.json' }] },
    },
    modifiers: {
      theme: {
        contexts: {
          dark: [{ $ref: 'dark.tokens.json' }],
          light: [{ $ref: 'light.tokens.json' }],
        },
        default: 'light',
      },
    },
    resolutionOrder: [
      { $ref: '#/sets/primitives' },
      { $ref: '#/modifiers/theme' },
    ],
    ...overrides,
  });
}

test('returns the files of the sets relative to the resolver file', () => {
  const subject = Resolver.fromJSON(
    resolverFile(),
    './tokens/meteor.resolver.json',
  );

  expect(subject.setFiles()).toStrictEqual(['./tokens/primitives.tokens.json']);
});

test('returns the files of a resolver file that has no directory in its path', () => {
  const subject = Resolver.fromJSON(resolverFile(), 'meteor.resolver.json');

  expect(subject.setFiles()).toStrictEqual(['./primitives.tokens.json']);
});

test('returns the files of the sets in resolution order', () => {
  const subject = Resolver.fromJSON(
    resolverFile({
      sets: {
        first: { sources: [{ $ref: 'a.tokens.json' }] },
        second: { sources: [{ $ref: 'b.tokens.json' }] },
      },
      resolutionOrder: [{ $ref: '#/sets/second' }, { $ref: '#/sets/first' }],
    }),
    './tokens/meteor.resolver.json',
  );

  expect(subject.setFiles()).toStrictEqual([
    './tokens/b.tokens.json',
    './tokens/a.tokens.json',
  ]);
});

test('returns the contexts of a modifier with the default context first', () => {
  const subject = Resolver.fromJSON(
    resolverFile(),
    './tokens/meteor.resolver.json',
  );

  expect(subject.contexts('theme')).toStrictEqual([
    { name: 'light', isDefault: true, files: ['./tokens/light.tokens.json'] },
    { name: 'dark', isDefault: false, files: ['./tokens/dark.tokens.json'] },
  ]);
});

test('uses the first context as the default when the modifier names none', () => {
  const subject = Resolver.fromJSON(
    resolverFile({
      modifiers: {
        theme: {
          contexts: {
            dark: [{ $ref: 'dark.tokens.json' }],
            light: [{ $ref: 'light.tokens.json' }],
          },
        },
      },
    }),
    './tokens/meteor.resolver.json',
  );

  expect(
    subject.contexts('theme').map((context) => context.name),
  ).toStrictEqual(['dark', 'light']);
});

test('throws for a modifier that does not exist', () => {
  const subject = Resolver.fromJSON(
    resolverFile(),
    './tokens/meteor.resolver.json',
  );

  expect(() => subject.contexts('contrast')).toThrowError(
    'Failed to read Resolver; The modifier "contrast" does not exist.',
  );
});

test('throws for a set that the resolution order names but that does not exist', () => {
  const subject = Resolver.fromJSON(
    resolverFile({ resolutionOrder: [{ $ref: '#/sets/missing' }] }),
    './tokens/meteor.resolver.json',
  );

  expect(() => subject.setFiles()).toThrowError(
    'Failed to read Resolver; The set "missing" does not exist.',
  );
});

test('throws for a default context that does not exist', () => {
  const subject = Resolver.fromJSON(
    resolverFile({
      modifiers: {
        theme: {
          contexts: { light: [{ $ref: 'light.tokens.json' }] },
          default: 'lihgt',
        },
      },
    }),
    './tokens/meteor.resolver.json',
  );

  expect(() => subject.contexts('theme')).toThrowError(
    'Failed to read Resolver; The default context "lihgt" of the modifier "theme" does not exist.',
  );
});

test('throws for an entry of the resolution order that is neither a set nor a modifier', () => {
  const subject = Resolver.fromJSON(
    resolverFile({ resolutionOrder: [{ $ref: '#/set/primitives' }] }),
    './tokens/meteor.resolver.json',
  );

  expect(() => subject.setFiles()).toThrowError(
    'Failed to read Resolver; The resolution order names "#/set/primitives", which is neither a set nor a modifier.',
  );
});

test('throws for a file that is not a resolver of version 2025.10', () => {
  expect(() =>
    Resolver.fromJSON(
      resolverFile({ version: '2024.01' }),
      './tokens/meteor.resolver.json',
    ),
  ).toThrowError(
    'Failed to create Resolver; The file "./tokens/meteor.resolver.json" is not a supported resolver',
  );
});
