import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { componentName, exportName, readIcons, sprite, writeSources } from '../scripts/lib/emit.mjs';
import { ROOTS } from '../scripts/lib/source.mjs';

let root;
const file = (variant, name, shape = '<path d="M4 4h16"/>') =>
  writeFileSync(join(root, 'svg', variant, `${name}.svg`), `${ROOTS[variant]}\n  ${shape}\n</svg>\n`);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'icons-'));
  for (const variant of ['stroke', 'fill']) mkdirSync(join(root, 'svg', variant), { recursive: true });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

test('names for JavaScript', () => {
  expect(exportName('user-plus')).toBe('userPlus');
  expect(exportName('function')).toBe('functionIcon');
  expect(exportName('package')).toBe('packageIcon');
  expect(componentName('user-plus')).toBe('UserPlusIcon');
  expect(componentName('function')).toBe('FunctionIcon');
});

test('an icon needs both variants and a name from the list', () => {
  file('stroke', 'trash');
  expect(() => readIcons(root, ['trash'])).toThrow(/trash.*fill/);
  file('fill', 'trash');
  expect(readIcons(root, ['trash', 'later'])).toHaveLength(1);
  expect(() => readIcons(root, ['other'])).toThrow(/trash.*icons\.json/);
});

test('writes the same sources every time, and removes what is gone', () => {
  for (const name of ['trash', 'function', 'user-plus']) for (const variant of ['stroke', 'fill']) file(variant, name);
  const out = join(root, 'generated');
  const read = (path) => readFileSync(join(out, path), 'utf8');
  writeSources(readIcons(root, ['trash', 'function', 'user-plus']), out);
  const first = read('set.ts');
  expect(first).toContain("export { functionIcon } from './icons/function.js';");
  expect(first).toContain("export { userPlus } from './icons/user-plus.js';");
  expect(read('icons/trash.ts')).toContain('export const trash: IconData = {');
  writeSources(readIcons(root, ['trash', 'function', 'user-plus']), out);
  expect(read('set.ts')).toBe(first);
  for (const variant of ['stroke', 'fill']) rmSync(join(root, 'svg', variant, 'user-plus.svg'));
  writeSources(readIcons(root, ['trash', 'function', 'user-plus']), out);
  expect(() => read('icons/user-plus.ts')).toThrow();
});

test('the sprite has one symbol for each drawing', () => {
  for (const variant of ['stroke', 'fill']) file(variant, 'trash');
  const text = sprite(readIcons(root, ['trash']));
  expect([...text.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1])).toEqual(['trash', 'trash-fill']);
});
