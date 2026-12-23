// Reads the hand-drawn files in svg/. One strict format, so no XML parser is needed: the root below,
// then one self-closed shape per line.
const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"';
const round = 'stroke-linecap="round" stroke-linejoin="round"';

export const ROOTS = {
  stroke: `${open} fill="none" stroke="currentColor" stroke-width="1.75" ${round}>`,
  fill: `${open} fill="currentColor" ${round}>`,
  brand: `${open} fill="currentColor">`,
};

const TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse']);
const GEOMETRY = new Set('d cx cy r rx ry x y width height x1 y1 x2 y2 points'.split(' '));
const drawn = /^(none|currentColor)$/;
// The crisp corner: the one join that is not round.
const join = /^miter$/;
// What each kind of file may paint with, besides what its root says.
const PAINT = {
  stroke: { fill: drawn, stroke: drawn, 'stroke-linejoin': join },
  fill: {
    fill: drawn,
    stroke: drawn,
    'stroke-width': /^(1\.75|2\.5)$/,
    'fill-rule': /^evenodd$/,
    'stroke-linejoin': join,
  },
  brand: { fill: /^(none|currentColor|#[0-9a-f]{6})$/, 'fill-rule': /^evenodd$/ },
};

/** The shapes of one file, as `[tag, attributes]` pairs. Throws, naming the file, when it breaks a rule. */
export function parseIcon(text, { variant, file }) {
  const fail = (reason) => {
    throw new Error(`${file}: ${reason}`);
  };
  const lines = text.trimEnd().split(/\r?\n/);
  if (lines[0] !== ROOTS[variant]) fail(`the root element must be exactly ${ROOTS[variant]}`);
  if (lines.at(-1) !== '</svg>') fail('the last line must be </svg>');
  const decimals = variant === 'brand' ? 3 : 2;
  const nodes = lines.slice(1, -1).map((line, i) => {
    const [, tag, rest] = /^\s*<([\w-]+)((?:\s+[\w:-]+="[^"<>&]*")*)\s*\/>$/.exec(line) ?? [];
    if (!tag) fail(`line ${i + 2} is not one self-closed shape`);
    if (!TAGS.has(tag)) fail(`<${tag}> is not allowed`);
    const attributes = {};
    for (const [, name, value] of rest.matchAll(/([\w:-]+)="([^"]*)"/g)) {
      const paint = PAINT[variant][name];
      if (paint ? !paint.test(value) : !GEOMETRY.has(name)) fail(`${name}="${value}" is not allowed`);
      if (!paint && new RegExp(`\\.\\d{${decimals + 1}}`).test(value)) fail(`${name} has over ${decimals} decimals`);
      attributes[name] = value;
    }
    return [tag, attributes];
  });
  if (nodes.length === 0) fail('the icon is empty');
  return nodes;
}
