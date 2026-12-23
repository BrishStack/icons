// Keeps the types of `<svg>` props, which come from this package, in the published declarations.
/// <reference types="@brishstack/web" preserve="true" />
import { createComponent, mergeProps, type Renderable, splitProps } from '@brishstack/js';
import type { JSX } from '@brishstack/js/jsx-runtime';
import { memo } from '@brishstack/signals';
import { Dynamic } from '@brishstack/web';
import { iconNodes, resolveIcon } from '../core/registry.js';
import { svgAttributes } from '../core/render.js';
import type { IconData, IconOptions } from '../core/types.js';
import type { IconName } from '../generated/names.js';

/** The icon's options, and anything else an `<svg>` takes. */
export type IconComponentProps = Omit<IconOptions, 'class'> &
  Omit<JSX.IntrinsicElements['svg'], keyof Omit<IconOptions, 'class'> | 'children'>;

export type IconProps = IconComponentProps &
  (
    | { /** A registered icon. */ name: IconName | (string & {}); icon?: undefined }
    | { /** The icon's data, from `@brishstack/icons/set`. */ icon: IconData; name?: undefined }
  );

export type IconComponent = (props: IconComponentProps) => Renderable;

// Every attribute an icon may have. They are listed because one that goes away has to be cleared.
const ATTRIBUTES = [
  ...['viewBox', 'width', 'height', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
  ...['data-bs-icon-flip', 'role', 'aria-label', 'aria-hidden'],
];

/**
 * Draws an icon by its registered name, or from its data. Written with `Dynamic` instead of JSX, which
 * compiles differently for browsers and servers: this one file runs in both.
 */
export function Icon(props: IconProps): Renderable {
  const [own, rest] = splitProps(props, ['name', 'icon', 'variant', 'size', 'strokeWidth', 'label', 'flip']);
  const data = memo(() => resolveIcon(own.icon ?? own.name ?? ''));
  const attributes = memo(() => {
    const all = svgAttributes(data(), own);
    // Named by the svg's own attributes instead of `label`: it must not be hidden then.
    if (rest['aria-label'] || rest['aria-labelledby']) {
      delete all['aria-hidden'];
      all.role = 'img';
    }
    return all;
  });
  const svg = {
    component: 'svg' as const,
    get children() {
      return iconNodes(data(), own.variant).map(([tag, shape]) =>
        createComponent(Dynamic, { component: tag as string, ...shape }),
      );
    },
  };
  for (const name of ATTRIBUTES) {
    Object.defineProperty(svg, name, { enumerable: true, get: () => attributes()[name] });
  }
  return createComponent(Dynamic, mergeProps(svg, rest));
}

/** A component for one icon. */
export function createIconComponent(icon: IconData): IconComponent {
  return (props) => createComponent(Icon, mergeProps(props, { icon }) as IconProps);
}
