#!/usr/bin/env node
// Installs the packed package into empty projects and checks what a user gets: on its own, and with
// the BrishStack packages that only /jsx needs.
//
//   npm run build && npm run check:packed
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const { name, exports } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const temp = mkdtempSync(join(tmpdir(), 'brishstack-icons-packed-'));
const failures = [];

function report(label, passed, detail = '') {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${label}`);
  if (!passed) failures.push(`${label}\n${detail}`);
}

async function project(folder, packages) {
  const app = join(temp, folder);
  mkdirSync(app);
  writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'app', private: true, type: 'module' }));
  await promisify(execFile)('npm', ['install', '--no-audit', '--no-fund', ...packages], { cwd: app });
  return app;
}

function loads(app, entry) {
  const { status, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', `await import('${entry}');`], {
    cwd: app,
    encoding: 'utf8',
  });
  report(`${entry} loads`, status === 0, stderr);
}

/** Bundling one icon must bring in no other. */
async function alone(app, entry, imported) {
  const { outputFiles } = await build({
    stdin: { contents: `import { ${imported} } from '${entry}'; console.log(${imported});`, resolveDir: app },
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    external: ['@brishstack/js', '@brishstack/signals', '@brishstack/web'],
    write: false,
    outfile: 'out.js',
  });
  const names = [...outputFiles[0].text.matchAll(/\/icons\/([a-z-]+)\.js/g)].map((match) => match[1]);
  report(`${imported} from ${entry} brings in no other icon`, String([...new Set(names)]) === 'trash', String(names));
}

try {
  execFileSync('npm', ['pack', '--pack-destination', temp], { cwd: root, stdio: 'pipe' });
  const tarball = join(
    temp,
    readdirSync(temp).find((file) => file.endsWith('.tgz')),
  );
  const js = ['signals', 'core', 'web'].map((folder) => join(root, '../js/packages', folder));
  const [plain, full] = await Promise.all([project('plain', [tarball]), project('full', [tarball, ...js])]);
  report('installs no other package', !existsSync(join(plain, 'node_modules/@brishstack/js')));

  for (const [key, target] of Object.entries(exports)) {
    const entry = `${name}${key.slice(1)}`;
    if (typeof target === 'object') loads(key === './jsx' ? full : plain, entry);
    else if (!key.includes('*')) report(`${entry} exists`, existsSync(join(plain, 'node_modules', name, target)));
  }
  const bundle = readFileSync(join(plain, 'node_modules', name, 'dist/bundle.js'), 'utf8');
  report('the bundle needs no other file', !/\b(?:from|import)\s*["']/.test(bundle));
  report(
    'the notices are included',
    ['LICENSE', 'BRANDS.md'].every((file) => existsSync(join(plain, 'node_modules', name, file))),
  );
  report('SVG files exist', existsSync(join(plain, 'node_modules', name, 'dist/svg/fill/trash.svg')));
  await alone(plain, `${name}/set`, 'trash');
  await alone(full, `${name}/jsx`, 'TrashIcon');
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.join('\n\n')}`);
  process.exit(1);
}
