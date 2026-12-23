import { expect, test } from 'vitest';
import * as set from '../src/generated/set.js';
import { createIcon, type IconData, renderIcon } from '../src/index.js';

const parse = (text: string) => {
  const holder = document.createElement('div');
  holder.innerHTML = text;
  return holder.firstElementChild!;
};

test('draws the same element as the text', () => {
  for (const icon of Object.values(set) as IconData[]) {
    for (const variant of ['stroke', 'fill'] as const) {
      const options = { variant, size: 20, label: 'A "label"', class: 'x', flip: true };
      expect(createIcon(icon, options).outerHTML).toBe(
        parse(renderIcon(icon, options)).outerHTML.replace(/ xmlns="[^"]*"/, ''),
      );
    }
  }
});

test('makes SVG elements', () => {
  const svg = createIcon(set.home);
  expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
  expect(svg.firstElementChild!.namespaceURI).toBe('http://www.w3.org/2000/svg');
});
