import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
// @ts-expect-error A build script, without types.
import { drawings, sprite } from '../scripts/lib/emit.mjs';
import * as set from '../src/generated/set.js';
import { createIcon, type IconData, renderIcon } from '../src/index.js';

const parse = (text: string) => new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
const shapes = (el: Element) =>
  [...el.children].map((child) => [
    child.localName,
    Object.fromEntries([...child.attributes].map((a) => [a.name, a.value])),
  ]);
const kebab = (name: string) => name.replace(/Icon$/, '').replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

test.each(Object.entries(set) as [string, IconData][])('%s is the same drawing in every format', (key, data) => {
  const name = kebab(key);
  const symbols = parse(sprite([{ name, data }]));
  for (const variant of ['stroke', 'fill'] as const) {
    if (!('stroke' in data)) continue;
    const source = shapes(parse(readFileSync(`svg/${variant}/${name}.svg`, 'utf8')));
    expect(source.length).toBeGreaterThan(0);
    const { root, shapes: text } = drawings([{ name, data }])[variant === 'stroke' ? 0 : 1];
    expect(shapes(parse(`${root}${text}</svg>`))).toEqual(source);
    expect(shapes(symbols.children[variant === 'stroke' ? 0 : 1]!)).toEqual(source);
    expect(shapes(parse(renderIcon(data, { variant })))).toEqual(source);
    expect(shapes(createIcon(data, { variant }))).toEqual(source);
  }
});
