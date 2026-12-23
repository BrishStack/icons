import { readFileSync } from 'node:fs';
import { createComponent } from '@brishstack/js';
import { render } from '@brishstack/web';
import { expect, test } from 'vitest';
// @ts-expect-error A build script, without types.
import { drawings, sprite } from '../scripts/lib/emit.mjs';
import '../src/element-all.js';
import * as generated from '../src/generated/components.js';
import * as set from '../src/generated/set.js';
import { createIcon, type IconData, renderIcon } from '../src/index.js';

const parse = (text: string) => new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
const components = new Map(Object.entries(generated));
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
    // A logo has one drawing, whatever the variant.
    const file = 'brand' in data ? `brand/${name.slice('brand-'.length)}` : `${variant}/${name}`;
    const index = 'brand' in data || variant === 'stroke' ? 0 : 1;
    const source = shapes(parse(readFileSync(`svg/${file}.svg`, 'utf8')));
    expect(source.length).toBeGreaterThan(0);
    const { root, shapes: text } = drawings([{ name, data }])[index];
    expect(shapes(parse(`${root}${text}</svg>`))).toEqual(source);
    expect(shapes(symbols.children[index]!)).toEqual(source);
    expect(shapes(parse(renderIcon(data, { variant })))).toEqual(source);
    expect(shapes(createIcon(data, { variant }))).toEqual(source);
    const page = document.createElement('div');
    document.body.replaceChildren(page);
    const component = `${key.replace(/Icon$/, '').replace(/^./, (c) => c.toUpperCase())}Icon`;
    const dispose = render(() => createComponent(components.get(component)!, { variant }), page);
    expect(shapes(page.querySelector('svg')!)).toEqual(source);
    dispose();
    page.innerHTML = `<bs-icon name="${name}" variant="${variant}"></bs-icon>`;
    expect(shapes(page.querySelector('svg')!)).toEqual(source);
  }
});
