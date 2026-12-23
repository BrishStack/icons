import type { IconData, IconNode, IconVariant } from './types.js';

const TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse']);
const ATTRIBUTES = new Set(
  'd cx cy r rx ry x y width height x1 y1 x2 y2 points fill-rule stroke-width stroke-linecap stroke-linejoin'.split(
    ' ',
  ),
);
const PAINT = /^(none|currentColor|#[0-9a-f]{3,8})$/i;

/** Only shapes, and only attributes that draw: icon data may come from anywhere. */
function safeNodes(nodes: unknown): IconNode[] {
  if (!Array.isArray(nodes)) return [];
  return nodes.flatMap((node): IconNode[] => {
    if (!Array.isArray(node) || !TAGS.has(node[0]) || !node[1] || typeof node[1] !== 'object') return [];
    const attributes = Object.entries(node[1] as Record<string, string | number>).filter(([name, value]) =>
      // `url(…)` would load something.
      name === 'fill' || name === 'stroke' ? PAINT.test(String(value)) : ATTRIBUTES.has(name),
    );
    return [[node[0], Object.fromEntries(attributes)]];
  });
}

const registry = new Map<string, IconData>();
const listeners = new Set<(name: string) => void>();
const warned = new Set<string>();

/** Add an icon under a name, or replace it. Anything in it that is not a plain shape is dropped. */
export function registerIcon(name: string, data: IconData): void {
  if (!name || !data || typeof data !== 'object') return;
  registry.set(
    name,
    'brand' in data ? { brand: safeNodes(data.brand) } : { stroke: safeNodes(data.stroke), fill: safeNodes(data.fill) },
  );
  for (const listener of listeners) listener(name);
}

export function registerIcons(icons: Readonly<Record<string, IconData>>): void {
  for (const [name, data] of Object.entries(icons ?? {})) registerIcon(name, data);
}

export const getIcon = (name: string): IconData | undefined => registry.get(name);
export const hasIcon = (name: string): boolean => registry.has(name);
export const listIcons = (): string[] => [...registry.keys()];

/** Called with each name as it is registered. Returns a function that stops it. */
export function onRegister(listener: (name: string) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Icon data, from itself or from its registered name. An unknown name warns once. */
export function resolveIcon(icon: IconData | string): IconData | undefined {
  if (icon && typeof icon === 'object') return icon;
  const data = registry.get(icon);
  const name = String(icon);
  // shortcut: only the first 100 names, so a server that draws names from data does not collect them for ever.
  if (!data && !warned.has(name) && warned.size < 100) {
    warned.add(name);
    console.warn(`@brishstack/icons: no icon is registered as "${name}".`);
  }
  return data;
}

/** The shapes to draw. */
export function iconNodes(icon: IconData | undefined, variant: IconVariant | undefined): readonly IconNode[] {
  if (!icon) return [];
  return safeNodes('brand' in icon ? icon.brand : variant === 'fill' ? icon.fill : icon.stroke);
}
