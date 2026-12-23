import { iconNodes, resolveIcon } from './registry.js';
import type { IconData, IconOptions } from './types.js';

export const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

/** The attributes of the `<svg>` around an icon, in one place for every way of drawing it. */
export function svgAttributes(icon: IconData | undefined, options: IconOptions): Record<string, string> {
  // An empty value, as templates often write, is no value.
  const size = String(options.size ?? '') || '1em';
  const strokeWidth = Number(options.strokeWidth ?? Number.NaN);
  const attributes: Record<string, string> = { viewBox: '0 0 24 24', width: size, height: size };
  const brand = icon !== undefined && 'brand' in icon;
  if (brand || options.variant === 'fill') {
    attributes.fill = 'currentColor';
  } else {
    attributes.fill = 'none';
    attributes.stroke = 'currentColor';
    attributes['stroke-width'] = String(Number.isFinite(strokeWidth) ? strokeWidth : 1.75);
  }
  if (!brand) {
    attributes['stroke-linecap'] = 'round';
    attributes['stroke-linejoin'] = 'round';
  }
  if (options.class) attributes.class = options.class;
  if (options.flip) attributes['data-bs-icon-flip'] = '';
  if (options.label) {
    attributes.role = 'img';
    attributes['aria-label'] = options.label;
  } else {
    attributes['aria-hidden'] = 'true';
  }
  return attributes;
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const write = (attributes: Readonly<Record<string, string | number>>): string =>
  Object.entries(attributes)
    .map(([name, value]) => ` ${name}="${String(value).replace(/[&<>"]/g, (c) => ENTITIES[c]!)}"`)
    .join('');

/** An icon as SVG text, for a server, a template or a build step. */
export function renderIcon(icon: IconData | string, options: IconOptions = {}): string {
  const data = resolveIcon(icon);
  const shapes = iconNodes(data, options.variant).map(([tag, attributes]) => `<${tag}${write(attributes)}></${tag}>`);
  return `<svg xmlns="${SVG_NAMESPACE}"${write(svgAttributes(data, options))}>${shapes.join('')}</svg>`;
}
