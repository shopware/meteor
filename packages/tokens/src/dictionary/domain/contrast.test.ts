import { expect, test } from 'vitest';
import { contrastRatio } from './contrast.js';

test('returns 21 for black on white', () => {
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
});

test('returns 1 for two equal colors', () => {
  expect(contrastRatio('#616a78', '#616a78')).toBe(1);
});

test('returns the same ratio when foreground and background are swapped', () => {
  expect(contrastRatio('#616a78', '#ffffff')).toBe(
    contrastRatio('#ffffff', '#616a78'),
  );
});

test('matches the published ratio of a known pair', () => {
  // #767676 is the lightest gray that reaches 4.5:1 on white
  expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
});

test('throws for a color with transparency', () => {
  expect(() => contrastRatio('#10101399', '#ffffff')).toThrowError(
    'Failed to calculate contrast; "#10101399" is not an opaque hex color.',
  );
});
