#!/usr/bin/env node
// Checks the drawings in svg/ and writes src/generated/ from them; with --assets, also dist/svg/,
// dist/sprite.svg and dist/rtl.css.
import { copyFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readIcons, writeAssets, writeSources } from './lib/emit.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const names = Object.values(JSON.parse(readFileSync(join(root, 'icons.json'), 'utf8'))).flat();
try {
  const icons = readIcons(root, names);
  writeSources(icons, join(root, 'src/generated'));
  if (process.argv.includes('--assets')) {
    // From nothing, so an icon that was taken out is not published by an old build.
    rmSync(join(root, 'dist'), { recursive: true, force: true });
    writeAssets(icons, join(root, 'dist'));
    copyFileSync(join(root, 'src/rtl.css'), join(root, 'dist/rtl.css'));
  }
  const logos = icons.filter(({ data }) => 'brand' in data).length;
  console.log(`${icons.length - logos} of ${names.length} icons drawn, ${logos} logos`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
