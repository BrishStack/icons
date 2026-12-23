/// <reference types="vite/client" />
import axe from 'axe-core';
import { afterEach, expect, test, vi } from 'vitest';
import '../../src/element.js';
import '../../src/rtl.css';
import { heart, home, trash } from '../../src/generated/set.js';
import { createIcon, registerIcon, registerIcons } from '../../src/index.js';

registerIcons({ home, trash });
afterEach(() => document.body.replaceChildren());

const show = (html: string) => {
  document.body.innerHTML = html;
  return document.querySelector('bs-icon')!;
};

test('draws its icon and follows its attributes', () => {
  const el = show('<bs-icon name="trash" size="20"></bs-icon>');
  expect(el.firstElementChild!.isEqualNode(createIcon(trash, { size: 20 }))).toBe(true);
  el.setAttribute('variant', 'fill');
  el.setAttribute('label', 'Delete');
  expect(el.firstElementChild!.isEqualNode(createIcon(trash, { size: 20, variant: 'fill', label: 'Delete' }))).toBe(
    true,
  );
  el.setAttribute('name', 'home');
  el.removeAttribute('variant');
  el.setAttribute('stroke-width', '1.5');
  expect(el.firstElementChild!.isEqualNode(createIcon(home, { size: 20, label: 'Delete', strokeWidth: 1.5 }))).toBe(
    true,
  );
  expect(el.childElementCount).toBe(1);
});

test('draws when its icon is registered later, and stops listening once removed', () => {
  const el = show('<bs-icon name="later"></bs-icon>');
  expect(el.querySelector('path')).toBeNull();
  registerIcon('later', heart);
  expect(el.querySelector('path')).not.toBeNull();
  el.remove();
  registerIcon('later', { stroke: [], fill: [] });
  expect(el.querySelector('path')).not.toBeNull();
  document.body.append(el);
  expect(el.querySelector('path')).toBeNull();
});

test('an unknown name keeps its space and its label, and warns once if it stays unknown', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = show('<button><bs-icon name="trsh" label="Delete" size="40"></bs-icon></button>');
  expect(el.getBoundingClientRect().width).toBe(40);
  expect(el.firstElementChild!.getAttribute('aria-label')).toBe('Delete');
  expect(warn).not.toHaveBeenCalled();
  await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(1), 3000);
  warn.mockRestore();
});

test('empty and broken attributes count as not given', () => {
  const el = show('<bs-icon name="trash" size="" stroke-width="abc"></bs-icon>');
  expect(el.firstElementChild!.isEqualNode(createIcon(trash))).toBe(true);
});

test('a second copy of the module does not throw', async () => {
  const copy = new URL('../../src/element.ts?copy', import.meta.url).href;
  const { BsIconElement } = await import(/* @vite-ignore */ copy);
  expect(BsIconElement).not.toBe(customElements.get('bs-icon'));
});

test('is accessible with and without a label', async () => {
  show(
    '<main><h1>Icons</h1><bs-icon name="trash" label="Delete"></bs-icon><button><bs-icon name="home"></bs-icon>Home</button></main>',
  );
  const { violations } = await axe.run(document.querySelector('main')!);
  expect(violations).toEqual([]);
});

test('flip mirrors only in right-to-left text', () => {
  document.body.innerHTML = `<div dir="rtl"><bs-icon name="home" flip></bs-icon><bs-icon name="home"></bs-icon>
    <p dir="ltr"><bs-icon name="home" flip></bs-icon></p></div>`;
  const transforms = [...document.querySelectorAll('svg')].map((svg) => getComputedStyle(svg).transform);
  expect(transforms).toEqual(['matrix(-1, 0, 0, 1, 0, 0)', 'none', 'none']);
});
