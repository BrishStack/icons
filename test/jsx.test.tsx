import { signal } from '@brishstack/signals';
import { render } from '@brishstack/web';
import { afterEach, expect, test } from 'vitest';
import { heart, trash } from '../src/generated/set.js';
import { createIcon, registerIcons } from '../src/index.js';
import { Icon, TrashIcon } from '../src/jsx/index.js';

registerIcons({ heart, trash });
let dispose: (() => void) | undefined;
afterEach(() => dispose?.());

const show = (view: () => unknown) => {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  dispose = render(view as never, root);
  return root.querySelector('svg')!;
};
const attributes = (el: Element) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));
const same = (a: Element, b: Element) => {
  expect(attributes(a)).toEqual(attributes(b));
  expect([...a.children].map((c) => [c.localName, attributes(c)])).toEqual(
    [...b.children].map((c) => [c.localName, attributes(c)]),
  );
};

test('a component draws its icon', () => {
  const svg = show(() => <TrashIcon />);
  same(svg, createIcon(trash));
  expect(svg.firstElementChild!.namespaceURI).toBe('http://www.w3.org/2000/svg');
});

test('name, variant and label stay live', () => {
  const [name, setName] = signal('trash');
  const [variant, setVariant] = signal<'stroke' | 'fill'>('stroke');
  const [label, setLabel] = signal<string | undefined>(undefined);
  const svg = show(() => <Icon name={name()} variant={variant()} label={label()} size={20} />);
  same(svg, createIcon(trash, { size: 20 }));
  setName('heart');
  setVariant('fill');
  setLabel('Like');
  same(svg, createIcon(heart, { size: 20, variant: 'fill', label: 'Like' }));
  setLabel(undefined);
  same(svg, createIcon(heart, { size: 20, variant: 'fill' }));
});

test('an aria-label of its own names the icon', () => {
  const svg = show(() => <TrashIcon aria-label="Delete" />);
  expect([svg.getAttribute('role'), svg.getAttribute('aria-label')]).toEqual(['img', 'Delete']);
  expect(svg.hasAttribute('aria-hidden')).toBe(false);
});

test("the svg element's own props reach it", () => {
  let clicks = 0;
  let el: SVGSVGElement | undefined;
  const svg = show(() => (
    <TrashIcon class="big" data-x="1" onClick={() => clicks++} ref={(node: SVGSVGElement) => (el = node)} />
  ));
  svg.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(svg.getAttribute('class')).toBe('big');
  expect(svg.getAttribute('data-x')).toBe('1');
  expect(clicks).toBe(1);
  expect(el).toBe(svg);
});
