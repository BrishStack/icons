import { iconNodes, resolveIcon } from './registry.js';
import { SVG_NAMESPACE, svgAttributes } from './render.js';
import type { IconData, IconOptions } from './types.js';

function element(tag: string, attributes: Readonly<Record<string, string | number>>): SVGElement {
  const el = document.createElementNS(SVG_NAMESPACE, tag) as SVGElement;
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, String(value));
  return el;
}

/** An icon as a DOM element. Nothing is parsed, so it works under a strict content security policy. */
export function createIcon(icon: IconData | string, options: IconOptions = {}): SVGSVGElement {
  const data = resolveIcon(icon);
  const svg = element('svg', svgAttributes(data, options)) as SVGSVGElement;
  svg.append(...iconNodes(data, options.variant).map(([tag, attributes]) => element(tag, attributes)));
  return svg;
}
