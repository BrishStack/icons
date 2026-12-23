import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const sets = JSON.parse(readFileSync(new URL('../icons.json', import.meta.url), 'utf8'));
const names = Object.values(sets).flat();

test('272 names in 17 sets, each once', () => {
  expect(Object.keys(sets)).toHaveLength(17);
  expect(names).toHaveLength(272);
  expect(new Set(names).size).toBe(272);
});

test('every name can be a file, a sprite id and an export', () => {
  for (const name of names) {
    expect(name).toMatch(/^[a-z]+(-[a-z]+)*$/);
    // `trash-fill` is the sprite's id for the fill drawing, and `brand-` belongs to logos.
    expect(name).not.toMatch(/-(fill|stroke)$|^brand-/);
  }
});

test('every name is drawn', () => {
  const missing = names.filter((name) => !existsSync(new URL(`../svg/stroke/${name}.svg`, import.meta.url)));
  expect(missing).toEqual([]);
});

test('BRANDS.md records every logo, and only logos that are here', () => {
  const files = readdirSync(new URL('../svg/brand/', import.meta.url)).map((file) => `brand-${file.slice(0, -4)}`);
  const text = readFileSync(new URL('../BRANDS.md', import.meta.url), 'utf8');
  const recorded = [...text.matchAll(/^\| `(brand-[a-z-]+)` \|/gm)].map((match) => match[1]);
  expect(recorded.sort()).toEqual(files.sort());
  expect(files).toHaveLength(32);
});
