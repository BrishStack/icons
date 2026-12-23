#!/usr/bin/env node
// Writes preview.html, for reviewing drawings: large, then at real sizes on light and dark.
//
//   npm run preview -- plus check     (all icons without names)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawings, readIcons } from './lib/emit.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const all = readIcons(root, Object.values(JSON.parse(readFileSync(join(root, 'icons.json'), 'utf8'))).flat());
const asked = process.argv.slice(2);
const unknown = asked.filter((name) => !all.some((icon) => icon.name === name));
if (unknown.length) {
  console.error(`Not drawn: ${unknown.join(', ')}`);
  process.exit(1);
}
const icons = asked.length ? all.filter((icon) => asked.includes(icon.name)) : all;

const draw = (icon, size) =>
  drawings([icon]).map(
    ({ root, shapes }) => `${root.slice(0, -1)} width="${size}" height="${size}" aria-hidden="true">${shapes}</svg>`,
  );
const row = (size, variant) =>
  `<div class="row">${icons.map((icon) => draw(icon, size)[variant] ?? '').join('')}</div>`;
const sizes = [16, 20, 24]
  .map(
    (size) =>
      `<h2>${size} px</h2><div class="pair"><div>${row(size, 0)}${row(size, 1)}</div><div class="dark">${row(size, 0)}${row(size, 1)}</div></div>`,
  )
  .join('');
writeFileSync(
  join(root, 'preview.html'),
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Icon preview</title>
<style>
body{font:15px/1.5 system-ui;color:#1b1f24;background:#fff;margin:32px auto;max-width:1040px;padding:0 20px}h1{font-size:24px;margin:0 0 16px}h2{font-size:15px;margin:20px 0 6px}
.large{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}figure{margin:0;padding:16px 8px 10px;border:1px solid #d5dae0;border-radius:10px;text-align:center}figure svg{margin:0 5px}figcaption{margin-top:8px;font-size:13px;color:#4a525c}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pair>div{padding:12px 16px;border-radius:10px;background:#f3f5f7}.pair>.dark{background:#14181d;color:#f1f3f5}.row{display:flex;flex-wrap:wrap;gap:12px;margin:6px 0}
</style><h1>Icon preview: ${icons.length}</h1>
<div class="large">${icons.map((icon) => `<figure>${draw(icon, 56).join('')}<figcaption>${icon.name}</figcaption></figure>`).join('')}</div>${sizes}</html>\n`,
);
console.log(`preview.html: ${icons.length} icons`);
