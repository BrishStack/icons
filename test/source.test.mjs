import { expect, test } from 'vitest';
import { parseIcon, ROOTS } from '../scripts/lib/source.mjs';

const icon = (variant, ...lines) => `${ROOTS[variant]}\n${lines.map((l) => `  ${l}\n`).join('')}</svg>\n`;
const parse = (variant, ...lines) => parseIcon(icon(variant, ...lines), { variant, file: 'trash.svg' });

test('reads the shapes of each kind of file', () => {
  expect(
    parse('stroke', '<path d="M4 4h16"/>', '<circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/>'),
  ).toEqual([
    ['path', { d: 'M4 4h16' }],
    ['circle', { cx: '12', cy: '12', r: '1.25', fill: 'currentColor', stroke: 'none' }],
  ]);
  expect(parse('fill', '<path d="M4 4h16" fill="none" stroke="currentColor" stroke-width="2.5"/>')).toHaveLength(1);
  expect(parse('stroke', '<path d="M4 4h16v16" stroke-linejoin="miter"/>')).toHaveLength(1);
  expect(parse('brand', '<path d="M4.123 4h16z" fill="#1877f2"/>')).toHaveLength(1);
});

test.each([
  ['another root', 'stroke', `<svg viewBox="0 0 24 24">\n  <path d="M4 4h16"/>\n</svg>\n`, /root/],
  ['a group', 'stroke', ['<g/>'], /<g>/],
  ['a script', 'stroke', ['<script/>'], /<script>/],
  ['an id', 'stroke', ['<path d="M4 4h1" id="a"/>'], /id/],
  ['a style', 'stroke', ['<path d="M4 4h1" style="fill:red"/>'], /style/],
  ['a transform', 'stroke', ['<path d="M4 4h1" transform="scale(2)"/>'], /transform/],
  ['a handler', 'stroke', ['<path d="M4 4h1" onload="x()"/>'], /onload/],
  ['another line width', 'stroke', ['<path d="M4 4h1" stroke-width="2"/>'], /stroke-width/],
  [
    'another fill line width',
    'fill',
    ['<path d="M4 4h1" fill="none" stroke="currentColor" stroke-width="2"/>'],
    /stroke-width/,
  ],
  ['another join', 'stroke', ['<path d="M4 4h1" stroke-linejoin="bevel"/>'], /linejoin/],
  ['too many decimals', 'stroke', ['<path d="M10.123 4h1"/>'], /decimals/],
  ['a colour', 'stroke', ['<path d="M4 4h1" fill="red"/>'], /fill/],
  ['a fixed colour outside logos', 'fill', ['<path d="M4 4h1" fill="#fff"/>'], /fill/],
  ['no shapes', 'stroke', [], /empty/],
  ['text that is not a shape', 'stroke', ['hello'], /line 2/],
])('refuses %s', (_, variant, content, reason) => {
  const text = Array.isArray(content) ? icon(variant, ...content) : content;
  const read = () => parseIcon(text, { variant, file: 'trash.svg' });
  expect(read).toThrow(reason);
  expect(read).toThrow(/trash\.svg/);
});
