import { expect, test } from 'vitest';
import icons from '../../icons.json' with { type: 'json' };
import keylines from '../../keylines.json' with { type: 'json' };
import { getIcon, type IconData, listIcons, renderIcon } from '../../src/index.js';
import '../../src/generated/all.js';

const SIZES: Record<string, [width: number, height: number]> = {
  circle: [18, 18],
  square: [17, 17],
  wide: [20, 15],
  tall: [15, 20],
};
const isLogo = (name: string) => name.startsWith('brand-');
const names = listIcons().filter((name) => !isLogo(name));
const PIXELS = 480;

/** The box around what is painted, on the 24 grid. */
async function painted(name: string, variant: 'stroke' | 'fill') {
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(renderIcon(name, { variant, size: PIXELS }))}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PIXELS;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  let data = new Uint8ClampedArray();
  let ink = 0;
  // A busy WebKit sometimes draws nothing the first time.
  for (let attempt = 0; attempt < 5 && ink === 0; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 50));
    context.drawImage(image, 0, 0);
    data = context.getImageData(0, 0, PIXELS, PIXELS).data;
    for (let i = 3; i < data.length; i += 4) if (data[i]! >= 128) ink++;
  }
  expect(ink, `${name} ${variant} paints something`).toBeGreaterThan(0);
  let [left, top, right, bottom] = [PIXELS, PIXELS, 0, 0];
  for (let i = 0; i < PIXELS * PIXELS; i++) {
    if (data[i * 4 + 3]! < 128) continue;
    const [x, y] = [i % PIXELS, Math.floor(i / PIXELS)];
    [left, top] = [Math.min(left, x), Math.min(top, y)];
    [right, bottom] = [Math.max(right, x + 1), Math.max(bottom, y + 1)];
  }
  const unit = (pixels: number) => (pixels * 24) / PIXELS;
  return { left: unit(left), top: unit(top), right: unit(right), bottom: unit(bottom), ink };
}

/** The smallest space between separate parts of the stroke drawing. */
function smallestGap(icon: IconData): number {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  document.body.replaceChildren(svg);
  const parts = ('stroke' in icon ? icon.stroke : []).flatMap(([tag, attributes]) =>
    // Each line of a path on its own. Paths in this set start every line with an absolute M.
    (tag === 'path' ? String(attributes.d).split(/(?=M)/) : ['']).map((d) => {
      const shape = document.createElementNS('http://www.w3.org/2000/svg', tag) as SVGGeometryElement;
      for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, String(value));
      if (d) shape.setAttribute('d', d);
      svg.append(shape);
      const length = shape.getTotalLength();
      const points = Array.from({ length: 201 }, (_, i) => shape.getPointAtLength((length * i) / 200));
      return { half: attributes.stroke === 'none' ? 0 : 0.875, points };
    }),
  );
  const between = (a: (typeof parts)[number], b: (typeof parts)[number]) => {
    let least = Number.POSITIVE_INFINITY;
    for (const p of a.points) for (const q of b.points) least = Math.min(least, (p.x - q.x) ** 2 + (p.y - q.y) ** 2);
    return Math.sqrt(least) - a.half - b.half;
  };
  let gap = Number.POSITIVE_INFINITY;
  parts.forEach((a, i) => {
    for (const b of parts.slice(i + 1)) {
      const space = between(a, b);
      // Parts that touch are one shape, and so are two that stand on a third.
      if (space <= 0 || parts.some((c) => c !== a && c !== b && between(c, a) <= 0 && between(c, b) <= 0)) continue;
      gap = Math.min(gap, space);
    }
  });
  return gap;
}

test('every drawn icon has a keyline, and only icons do', () => {
  const kinds = Object.values(keylines).flat();
  expect(new Set(kinds).size).toBe(kinds.length);
  expect(names.filter((name) => !kinds.includes(name))).toEqual([]);
  expect(kinds.filter((name) => !Object.values(icons).flat().includes(name))).toEqual([]);
});

test.each(names)('%s fits the grid, its keyline and the spacing', async (name) => {
  const kind = Object.entries(keylines).find(([, list]) => list.includes(name))?.[0] ?? '';
  for (const variant of ['stroke', 'fill'] as const) {
    const { left, top, right, bottom } = await painted(name, variant);
    expect(Math.min(left, top), `${variant} starts at 2`).toBeGreaterThanOrEqual(1.94);
    expect(Math.max(right, bottom), `${variant} ends at 22`).toBeLessThanOrEqual(22.06);
    const [width, height] = SIZES[kind] ?? [17, 17];
    // The heavier line of a fill with nothing to fill may take a little more room.
    const [over, room] = [Math.max(right - left - width, bottom - top - height), variant === 'fill' ? 1.4 : 0.65];
    expect(over, `${variant} is larger than its keyline`).toBeLessThanOrEqual(room);
    if (variant === 'fill' || kind === 'symbol') continue;
    const short = [width - (right - left), height - (bottom - top)].sort((a, b) => a - b);
    expect(short[0], 'fills its keyline in one direction').toBeLessThanOrEqual(0.65);
    expect(short[1], 'nearly fills it in the other').toBeLessThanOrEqual(3);
  }
  const [line, solid] = [await painted(name, 'stroke'), await painted(name, 'fill')];
  expect(solid.ink, 'fill is heavier than stroke').toBeGreaterThan(line.ink);
  for (const side of ['left', 'top', 'right', 'bottom'] as const) {
    expect(Math.abs(solid[side] - line[side]), `fill and stroke reach the same ${side}`).toBeLessThanOrEqual(1.1);
  }
  expect(smallestGap(getIcon(name)!), 'space between parts').toBeGreaterThanOrEqual(1.72);
});

test.each(listIcons().filter(isLogo))('%s is centred and as large as the icons around it', async (name) => {
  const { left, top, right, bottom } = await painted(name, 'fill');
  expect(Math.min(left, top)).toBeGreaterThanOrEqual(1.94);
  expect(Math.max(right, bottom)).toBeLessThanOrEqual(22.06);
  expect(Math.max(right - left, bottom - top)).toBeGreaterThanOrEqual(17.8);
  expect(Math.abs(left + right - 24)).toBeLessThanOrEqual(0.15);
  expect(Math.abs(top + bottom - 24)).toBeLessThanOrEqual(0.15);
});
