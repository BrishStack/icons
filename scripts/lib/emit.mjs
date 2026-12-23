// Turns the files in svg/ into the package's sources and its plain SVG files.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseIcon, ROOTS } from './source.mjs';

// Names a module cannot export as they are.
const RESERVED = new Set(['function', 'package']);
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());

export const exportName = (name) => (RESERVED.has(name) ? `${name}Icon` : camel(name));
export const componentName = (name) => `${camel(`-${name}`)}Icon`;

/** Every icon drawn so far, as `{ name, data: { stroke, fill } | { brand } }`, in the order of `names`. */
export function readIcons(root, names) {
  const files = Object.fromEntries(
    Object.keys(ROOTS).map((variant) => {
      const folder = join(root, 'svg', variant);
      const found = existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.svg')) : [];
      return [variant, new Set(found.map((file) => file.slice(0, -4)))];
    }),
  );
  const read = (variant, name) => {
    const file = `svg/${variant}/${name}.svg`;
    return parseIcon(readFileSync(join(root, file), 'utf8'), { variant, file });
  };
  for (const name of new Set([...files.stroke, ...files.fill])) {
    if (!names.includes(name)) throw new Error(`${name} is not in icons.json`);
    for (const variant of ['stroke', 'fill']) {
      if (!files[variant].has(name)) throw new Error(`${name} has no ${variant} drawing`);
    }
  }
  return [
    ...names
      .filter((name) => files.stroke.has(name))
      .map((name) => ({ name, data: { stroke: read('stroke', name), fill: read('fill', name) } })),
    ...[...files.brand].sort().map((name) => ({ name: `brand-${name}`, data: { brand: read('brand', name) } })),
  ];
}

/** Writes the TypeScript sources, replacing the folder. */
export function writeSources(icons, out) {
  rmSync(out, { recursive: true, force: true });
  const write = (path, text) => {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), text);
  };
  const lines = (line) => icons.map((icon) => `${line(icon.name)}\n`).join('');
  for (const { name, data } of icons) {
    write(
      `icons/${name}.ts`,
      `import type { IconData } from '../../core/types.js';\n\nexport const ${exportName(name)}: IconData = ${JSON.stringify(data, null, 2)};\n`,
    );
    write(
      `components/${name}.ts`,
      `import { createIconComponent, type IconComponent } from '../../jsx/icon.js';\nimport { ${exportName(name)} } from '../icons/${name}.js';\n\nexport const ${componentName(name)}: IconComponent = /* @__PURE__ */ createIconComponent(${exportName(name)});\n`,
    );
  }
  write(
    'set.ts',
    lines((name) => `export { ${exportName(name)} } from './icons/${name}.js';`),
  );
  write(
    'components.ts',
    lines((name) => `export { ${componentName(name)} } from './components/${name}.js';`),
  );
  write('names.ts', `export type IconName =\n${lines((name) => `  | '${name}'`).trimEnd()};\n`);
  write(
    'all.ts',
    `import { registerIcons } from '../core/registry.js';\nimport * as set from './set.js';\n\nregisterIcons({\n${lines((name) => `  '${name}': set.${exportName(name)},`)}});\n`,
  );
}

const shapes = (nodes) =>
  nodes.map(([tag, attributes]) => {
    const text = Object.entries(attributes).map(([name, value]) => ` ${name}="${value}"`);
    return `<${tag}${text.join('')}/>`;
  });

/** Each drawing, with its id in the sprite, its file under dist/svg/ and the root its source has. */
export const drawings = (icons) =>
  icons.flatMap(({ name, data }) =>
    Object.entries(data).map(([variant, nodes]) => ({
      id: variant === 'fill' ? `${name}-fill` : name,
      file: `${variant}/${variant === 'brand' ? name.slice('brand-'.length) : name}.svg`,
      root: ROOTS[variant],
      shapes: shapes(nodes).join(''),
    })),
  );

/** Every drawing as a `<symbol>`: `trash`, `trash-fill`, `brand-github`. */
export function sprite(icons) {
  const symbols = drawings(icons).map(({ id, root, shapes }) => {
    const attributes = root.slice('<svg xmlns="http://www.w3.org/2000/svg"'.length, -1);
    return `<symbol id="${id}"${attributes}>${shapes}</symbol>\n`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('')}</svg>\n`;
}

/** Writes dist/svg/ and dist/sprite.svg. */
export function writeAssets(icons, out) {
  rmSync(join(out, 'svg'), { recursive: true, force: true });
  for (const { file, root, shapes } of drawings(icons)) {
    mkdirSync(dirname(join(out, 'svg', file)), { recursive: true });
    writeFileSync(join(out, 'svg', file), `${root}${shapes}</svg>\n`);
  }
  writeFileSync(join(out, 'sprite.svg'), sprite(icons));
}
