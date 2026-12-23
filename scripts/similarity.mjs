#!/usr/bin/env node
// Lists the icons of other sets that look most like ours, for a person to judge. The other sets are
// downloaded to the system's temporary folder, never into this repository, and only names and scores
// are shown: nothing here is drawn towards or away from someone else's picture.
//
//   npm run similarity -- trash home     (all icons without names)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { center, closeness, SIZE } from './lib/compare.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SETS = {
  'feather-icons': 'dist/icons',
  'lucide-static': 'icons',
  '@tabler/icons': 'icons/outline',
  heroicons: '24/outline',
  '@phosphor-icons/core': 'assets/regular',
  '@iconify-json/iconamoon': 'svg',
};
// Same-named icons of Feather and Lucide, which grew out of Feather, score 0.90 (median); those of
// Feather and Tabler, drawn apart, 0.72; the best match under another name, 0.67.
const FLAG = 0.85;
const PIXELS = 96;

const cache = join(tmpdir(), 'brishstack-icons-similarity');
if (Object.keys(SETS).some((set) => !existsSync(join(cache, 'node_modules', set)))) {
  mkdirSync(cache, { recursive: true });
  writeFileSync(join(cache, 'package.json'), '{"private":true}');
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', ...Object.keys(SETS)], { cwd: cache });
}
// IconaMoon comes as one JSON file.
const moon = join(cache, 'node_modules/@iconify-json/iconamoon');
if (!existsSync(join(moon, 'svg'))) {
  mkdirSync(join(moon, 'svg'));
  for (const [name, { body }] of Object.entries(JSON.parse(readFileSync(join(moon, 'icons.json'), 'utf8')).icons)) {
    if (/-(bold|duotone|fill|light|thin)$/.test(name)) continue;
    const text = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`;
    writeFileSync(join(moon, 'svg', `${name}.svg`), text);
  }
}

const browser = await chromium.launch();

/** Each file as a black and white picture, all with the same line width. */
async function pictures(files) {
  const page = await browser.newPage();
  const out = [];
  for (let i = 0; i < files.length; i += 500) {
    const svgs = files.slice(i, i + 500).map((file) =>
      readFileSync(file, 'utf8')
        .replace(/stroke-width="[\d.]+"/g, 'stroke-width="1.75"')
        .replace(
          /<svg([^>]*)>/,
          (_, rest) => `<svg${rest.replace(/\s(width|height)="[^"]*"/g, '')} width="${PIXELS}" height="${PIXELS}">`,
        ),
    );
    const inks = await page.evaluate(
      async ([svgs, size]) => {
        const context = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true });
        const result = [];
        for (const svg of svgs) {
          const image = new Image();
          image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
          await image.decode();
          context.clearRect(0, 0, size, size);
          context.drawImage(image, 0, 0);
          const { data } = context.getImageData(0, 0, size, size);
          let bits = '';
          for (let p = 3; p < data.length; p += 4) bits += data[p] > 127 ? '1' : '0';
          result.push(bits);
        }
        return result;
      },
      [svgs, PIXELS],
    );
    for (const bits of inks) out.push(center(Uint8Array.from(bits, Number), PIXELS));
  }
  await page.close();
  return out;
}

const list = (folder) => readdirSync(folder).filter((file) => file.endsWith('.svg'));
try {
  const others = await Promise.all(
    Object.entries(SETS).map(async ([set, folder]) => {
      const path = join(cache, 'node_modules', set, folder);
      const files = list(path);
      // Drawn once and kept: these files do not change.
      const kept = join(cache, `${set.replace(/\W/g, '-')}-${SIZE}.bin`);
      if (!existsSync(kept)) writeFileSync(kept, Buffer.concat(await pictures(files.map((file) => join(path, file)))));
      const bytes = readFileSync(kept);
      const ink = (i) => new Uint8Array(bytes.subarray(i * SIZE * SIZE, (i + 1) * SIZE * SIZE));
      return { set, icons: files.map((file, i) => ({ name: file.slice(0, -4), ink: ink(i) })) };
    }),
  );
  const asked = process.argv.slice(2);
  const names = asked.length ? asked : list(join(root, 'svg/stroke')).map((file) => file.slice(0, -4));
  const ours = await pictures(names.map((name) => join(root, `svg/stroke/${name}.svg`)));
  names.forEach((name, i) => {
    const closest = others.map(({ set, icons }) => {
      const best = icons
        .map((icon) => ({ set, name: icon.name, score: closeness(ours[i], icon.ink) }))
        .reduce((a, b) => (b.score > a.score ? b : a));
      return best;
    });
    closest.sort((a, b) => b.score - a.score);
    const text = closest.map(
      (c) => `${c.score.toFixed(2)} ${c.set.replace(/^@iconify-json\/|^@|\/.*$|-(icons|static)$/g, '')}:${c.name}`,
    );
    console.log(`${closest[0].score >= FLAG ? 'CHECK' : '     '} ${name.padEnd(20)} ${text.join('   ')}`);
  });
} finally {
  await browser.close();
}
