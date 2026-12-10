import { expect, test } from 'vitest';
import { Color } from './Color.js';

test('creates a hex color out of an RGB value', () => {
  // GIVEN
  const subject = Color;

  // WHEN
  const result = subject.fromRGB(0, 0, 255);

  // THEN
  expect(result.toHex()).toBe('#0000ff');
});

test('creates a hex color out of an RGBA value', () => {
  const subject = Color;

  // WHEN
  const result = subject.fromRGB(0, 0, 255, 0);

  // THEN
  expect(result.toHex()).toBe('#0000ff00');
});

test('creates a hex color with full opacity out of an RGBA value', () => {
  const subject = Color;

  // WHEN
  const result = subject.fromRGB(0, 0, 255, 1);

  // THEN
  expect(result.toHex()).toBe('#0000ff');
});

test('creates a hex color with some opacity out of an RGBA value', () => {
  const subject = Color;

  // WHEN
  const result = subject.fromRGB(0, 0, 255, 0.5);

  // THEN
  expect(result.toHex()).toBe('#0000ff80');
});

test('creates a color out of a hex value', () => {
  expect(Color.fromHex('#0069fc').toHex()).toBe('#0069fc');
});

test('creates a color with some opacity out of a hex value', () => {
  expect(Color.fromHex('#101013', 0.6).toHex()).toBe('#10101399');
});

test('throws for a hex value that does not have six digits', () => {
  expect(() => Color.fromHex('#fff')).toThrowError(
    'Failed to create Color; "#fff" is not a hex color with six digits.',
  );
});

test.each([
  { oklch: [1, 0, 0], hex: '#ffffff' },
  { oklch: [0, 0, 0], hex: '#000000' },
  { oklch: [0.628, 0.2577, 29.23], hex: '#ff0000' },
  { oklch: [0.452, 0.3132, 264.05], hex: '#0000ff' },
  { oklch: [0.5999, 0, 0], hex: '#808080' },
] as const)('creates $hex out of an OKLCH value', ({ oklch, hex }) => {
  const [lightness, chroma, hue] = oklch;

  expect(Color.fromOklch(lightness, chroma, hue).toHex()).toBe(hex);
});

test('clips an OKLCH value that lies outside of sRGB', () => {
  expect(Color.fromOklch(0.7, 0.4, 145).toHex()).toMatch(/^#[0-9a-f]{6}$/);
});
