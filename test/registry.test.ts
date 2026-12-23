import { expect, test, vi } from 'vitest';
import { getIcon, hasIcon, type IconData, listIcons, registerIcon, registerIcons, renderIcon } from '../src/index.js';
import { onRegister } from '../src/core/registry.js';

const line: IconData = { stroke: [['path', { d: 'M4 4h16' }]], fill: [['path', { d: 'M4 4h16z' }]] };

test('registers, lists and replaces icons', () => {
  const heard: string[] = [];
  const stop = onRegister((name) => heard.push(name));
  registerIcon('one', line);
  registerIcons({ two: line, one: { stroke: [['circle', { r: 2 }]], fill: [] } });
  stop();
  registerIcon('three', line);
  expect(heard).toEqual(['one', 'two', 'one']);
  expect(listIcons()).toEqual(['one', 'two', 'three']);
  expect(getIcon('one')).toEqual({ stroke: [['circle', { r: 2 }]], fill: [] });
  expect(hasIcon('two')).toBe(true);
});

test('names from data never throw', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  for (const name of ['__proto__', 'constructor', '', undefined, null] as string[]) {
    expect(hasIcon(name)).toBe(false);
    expect(getIcon(name)).toBeUndefined();
    expect(renderIcon(name)).toMatch(/><\/svg>$/);
  }
  warn.mockRestore();
});

test('drops what could run or load something, and keeps the rest', () => {
  const hostile = {
    stroke: [
      ['script', { href: 'https://example.com/x.js' }],
      ['path', { d: 'M1 1h1', onload: 'x()', style: 'fill:red', fill: 'url(https://example.com/#a)' }],
      ['circle', { r: 2, fill: '#ff0000' }],
      null,
      ['path', null],
    ],
    fill: 'nonsense',
  } as unknown as IconData;
  const safe = [
    ['path', { d: 'M1 1h1' }],
    ['circle', { r: 2, fill: '#ff0000' }],
  ];
  registerIcon('hostile', hostile);
  expect(getIcon('hostile')).toEqual({ stroke: safe, fill: [] });
  // The same for data passed straight in.
  expect(renderIcon(hostile)).not.toMatch(/script|onload|style|url/);
  for (const bad of [null, 1, 'x', []]) expect(() => registerIcon('bad', bad as never)).not.toThrow();
  expect(() => registerIcons(null as never)).not.toThrow();
});
