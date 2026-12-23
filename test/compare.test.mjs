import { expect, test } from 'vitest';
import { center, closeness, SIZE } from '../scripts/lib/compare.mjs';

const ink = (inside) =>
  Uint8Array.from({ length: SIZE * SIZE }, (_, i) => (inside(i % SIZE, Math.floor(i / SIZE)) ? 1 : 0));
const top = ink((_, y) => y < 2);

test('the same drawing scores 1, and one far away 0', () => {
  expect(closeness(top, top)).toBe(1);
  expect(
    closeness(
      top,
      ink((_, y) => y > SIZE - 3),
    ),
  ).toBe(0);
});

test('the score is the share of the worse matched drawing', () => {
  // All of `top` lies on the other drawing, but only half of the other lies on it.
  const both = ink((_, y) => y < 2 || y >= SIZE - 2);
  expect(closeness(top, both)).toBeCloseTo(0.5);
  expect(closeness(both, top)).toBeCloseTo(0.5);
});

test('place and size do not matter', () => {
  const square = (from, to) => ink((x, y) => x >= from && x < to && y >= from && y < to);
  expect(center(square(4, 20), SIZE)).toEqual(center(square(10, 42), SIZE));
});
