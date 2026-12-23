import { expect, test, vi } from 'vitest';
import { type IconData, renderIcon } from '../src/index.js';

const icon: IconData = { stroke: [['path', { d: 'M4 4h16' }]], fill: [['path', { d: 'M4 4h16z' }]] };
const logo: IconData = { brand: [['path', { d: 'M1 1h1z' }]] };

test('draws the stroke variant, sized to the text and hidden from screen readers', () => {
  expect(renderIcon(icon)).toBe(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16"></path></svg>',
  );
});

test('draws the fill variant', () => {
  expect(renderIcon(icon, { variant: 'fill' })).toBe(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16z"></path></svg>',
  );
});

test('takes a size, a line width, a class and flip', () => {
  expect(renderIcon(icon, { size: 20 })).toContain('width="20" height="20"');
  expect(renderIcon(icon, { strokeWidth: 2 })).toContain('stroke-width="2"');
  expect(renderIcon(icon, { strokeWidth: 2, variant: 'fill' })).toBe(renderIcon(icon, { variant: 'fill' }));
  expect(renderIcon(icon, { class: 'a"b' })).toContain('class="a&quot;b"');
  expect(renderIcon(icon, { flip: true })).toContain('data-bs-icon-flip=""');
});

test('a label names the icon, escaped', () => {
  const svg = renderIcon(icon, { label: 'A "b" <c> & d' });
  expect(svg).toContain('role="img" aria-label="A &quot;b&quot; &lt;c&gt; &amp; d"');
  expect(svg).not.toContain('aria-hidden');
});

test('a logo has one drawing', () => {
  expect(renderIcon(logo, { variant: 'fill', strokeWidth: 3 })).toBe(renderIcon(logo));
  expect(renderIcon(logo)).not.toContain('stroke');
});

test('an unknown name is an empty icon, and warns once', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  expect(renderIcon('no-such', { size: 20 })).toMatch(/width="20".*><\/svg>$/);
  renderIcon('no-such');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]![0]).toContain('no-such');
  warn.mockRestore();
});
