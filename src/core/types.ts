export type IconTag = 'path' | 'circle' | 'rect' | 'line' | 'polyline' | 'polygon' | 'ellipse';

/** One shape of an icon. */
export type IconNode = readonly [tag: IconTag, attributes: Readonly<Record<string, string | number>>];

/** An icon in its two styles, or a logo, which has one drawing. All on a 24 by 24 grid. */
export type IconData =
  | { readonly stroke: readonly IconNode[]; readonly fill: readonly IconNode[] }
  | { readonly brand: readonly IconNode[] };

export type IconVariant = 'stroke' | 'fill';

export interface IconOptions {
  /** Default `'stroke'`. Logos have one drawing and ignore it. */
  variant?: IconVariant | undefined;
  /** Width and height: a number of pixels or a CSS length. Default `'1em'`, the size of the text around it. */
  size?: number | string | undefined;
  /** Line width of the stroke variant, on the 24 grid. Default `1.75`. */
  strokeWidth?: number | undefined;
  /** What the icon means, for screen readers. Without it the icon is hidden from them. */
  label?: string | undefined;
  class?: string | undefined;
  /** Mirror the icon in right-to-left text. Needs `@brishstack/icons/rtl.css`. */
  flip?: boolean | undefined;
}
