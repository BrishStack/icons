import { expect, test } from 'vitest';
import * as set from '../../src/generated/set.js';
import { createIcon, type IconData } from '../../src/index.js';

test.each(Object.entries(set) as [string, IconData][])('%s stays within 2 to 22', (_, data) => {
  for (const variant of ['stroke', 'fill'] as const) {
    const svg = createIcon(data, { variant, size: 240 });
    document.body.replaceChildren(svg);
    const sides = { left: 24, top: 24, right: 0, bottom: 0 };
    for (const shape of svg.children as unknown as Iterable<SVGGraphicsElement>) {
      const box = shape.getBBox();
      const style = getComputedStyle(shape);
      const half = style.stroke === 'none' ? 0 : Number.parseFloat(style.strokeWidth) / 2;
      sides.left = Math.min(sides.left, box.x - half);
      sides.top = Math.min(sides.top, box.y - half);
      sides.right = Math.max(sides.right, box.x + box.width + half);
      sides.bottom = Math.max(sides.bottom, box.y + box.height + half);
    }
    const message = `${variant} ${JSON.stringify(sides)}`;
    expect(Math.min(sides.left, sides.top), message).toBeGreaterThanOrEqual(1.99);
    expect(Math.max(sides.right, sides.bottom), message).toBeLessThanOrEqual(22.01);
  }
});
