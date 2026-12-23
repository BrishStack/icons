// What a page pays for each way of using the package: bundled and minified with the BrishStack peers
// left out, then gzipped (level 9). Each has a budget in size-budget.json; one over it fails.
//
//   npm run build && npm run size
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const budgets = JSON.parse(readFileSync(new URL('../size-budget.json', import.meta.url), 'utf8'));
const cases = {
  'one icon as text':
    "import { renderIcon } from './dist/index.js'; import { trash } from './dist/generated/set.js'; console.log(renderIcon(trash));",
  'one JSX icon': "import { TrashIcon } from './dist/jsx/index.js'; console.log(TrashIcon);",
  element: "import './dist/element.js';",
  'element-all': "import './dist/element-all.js';",
  bundle: "import './dist/bundle.js';",
};
let failed = false;

for (const [name, contents] of Object.entries(cases)) {
  const { outputFiles } = await build({
    stdin: { contents, resolveDir: fileURLToPath(new URL('..', import.meta.url)) },
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'neutral',
    external: ['@brishstack/*'],
    write: false,
    outfile: 'out.js',
  });
  const size = gzipSync(outputFiles[0].contents, { level: 9 }).length;
  const budget = budgets[name];
  const over = budget === undefined || size > budget;
  if (over) failed = true;
  console.log(`${name}: ${size} B gzip, budget ${budget ?? 'missing'} B: ${over ? 'FAIL' : 'PASS'}`);
}
if (failed) process.exit(1);
