# @brishstack/icons

An original icon set in two styles, stroke and fill, with common brand logos. Use it as SVG files, in plain HTML, as a custom element, as SVG text on a server, or as [`@brishstack/js`](https://github.com/BrishStack/js) JSX components. It has no runtime dependencies.

> **Status:** the first release is `0.1.0`, with 304 icons and 32 brand logos. Until `1.0.0`, a minor release may change the API.

## Use it

### Anywhere: SVG text or a DOM element

```js
import { createIcon, renderIcon } from '@brishstack/icons';
import { trash } from '@brishstack/icons/set';

renderIcon(trash, { variant: 'fill', size: 20 }); // '<svg …>…</svg>', also on a server
document.querySelector('button').append(createIcon(trash, { label: 'Delete' }));
```

A bundler keeps only the icons you import.

### Custom element

In a page with no build step, load the one file that holds the element and every icon:

```html
<script type="module" src="/node_modules/@brishstack/icons/dist/bundle.js"></script>
<bs-icon name="trash" variant="fill" label="Delete"></bs-icon>
```

With a bundler, use `import '@brishstack/icons/element-all'` instead.

To ship only some icons, import `@brishstack/icons/element` and register them yourself:

```js
import '@brishstack/icons/element';
import { registerIcons } from '@brishstack/icons';
import { trash, home } from '@brishstack/icons/set';

registerIcons({ trash, home });
```

A name that is not registered draws an empty icon of the right size, which fills in if it is registered later. The element itself is empty until its script runs. For a page rendered on a server, prefer `renderIcon`.

### `@brishstack/js` JSX

```tsx
import { Icon, TrashIcon } from '@brishstack/icons/jsx';

<TrashIcon variant="fill" />
<Icon name={item().icon} />
```

`Icon` draws a registered icon by name, for names that come from data. Register the ones you need as above, before they are drawn, or all of them with `import '@brishstack/icons/all'`. Both take any other `<svg>` attribute too. This entry point needs `@brishstack/js`, `@brishstack/signals` and `@brishstack/web`.

### SVG files and the sprite

The files are at `@brishstack/icons/svg/stroke/trash.svg` and `@brishstack/icons/svg/fill/trash.svg`. The sprite, `@brishstack/icons/sprite.svg`, holds them all as `trash` and `trash-fill`:

```html
<svg width="20" height="20" aria-hidden="true"><use href="/sprite.svg#trash-fill"></use></svg>
```

Serve the sprite from the same site as the page: browsers do not load `<use>` from another one.

## Options

| Option | `<bs-icon>` attribute | Default | |
| --- | --- | --- | --- |
| `variant` | `variant` | `stroke` | `stroke` or `fill` |
| `size` | `size` | `1em` | pixels, or a CSS length; `1em` follows the text |
| `strokeWidth` | `stroke-width` | `1.75` | stroke variant only |
| `label` | `label` | none | what the icon means, for screen readers |
| `flip` | `flip` | off | mirror in right-to-left text |
| `class` | none | none | on the `<svg>`; style `<bs-icon>` itself with its own class |

Icons take the colour of the text around them.

**Accessibility.** Without a `label` (or, in JSX, an `aria-label`) an icon is hidden from screen readers, which is right beside text that says the same thing. An icon alone in a button needs one, on the icon or on the button.

**Right to left.** Load `@brishstack/icons/rtl.css` once and add `flip` where direction has a meaning, such as a "back" arrow. Icons never turn around by themselves: `align-left` still means left. Safari before 16.4 shows them unflipped.

**Your own icons.** `registerIcon(name, { stroke, fill })` takes shapes as `[tag, attributes]` pairs on a 24 by 24 grid. Only plain shapes with geometry, `fill`, `stroke` and line attributes are kept, with colours as `none`, `currentColor` or hex. The rest, such as `transform`, is dropped, so icon data cannot carry a script.

**Brand logos.** 32 logos are named `brand-*`, such as `brand-github` or `BrandGithubIcon`, and work like every other icon, in stroke and fill. Fill is the logo's own solid shape, or a solid version of a logo made of thin lines; stroke is our line drawing of it. The logos belong to their owners and the MIT license does not cover them: read [BRANDS.md](BRANDS.md) before you use one.

## Drawing icons

Each icon is two files, `svg/stroke/<name>.svg` and `svg/fill/<name>.svg`, and everything else is generated from them.

**The signature: round everywhere, with one crisp corner at the lower right.** Containers and objects carry it. Shapes with a natural point (`heart`, arrows, chevrons) are crisp there. Where a crisp corner would hurt recognition or spacing (`settings`, `plus`), leave it out.

- 24 by 24 grid, with the painted area inside 2 to 22. Lines are 1.75 wide with round ends and joins; the crisp corner is `stroke-linejoin="miter"`.
- Each icon fills the size for its kind, listed in `keylines.json`: circle 18, square 17, wide 20 by 15, tall 15 by 20. They then look equal in a row, though they do not measure equal. Symbols such as chevrons may be smaller.
- Other corners have a radius of 3 on large shapes, 2 on medium ones and 1 on small ones. Dots have a radius of 1.25, or up to 1.6 where the dot is a main part of the icon (`more-horizontal`, `rss`).
- At least 1.75 between separate parts, and the same for cuts in fill. The tests measure the size of both styles and the spacing in stroke; look at the cuts in fill yourself.
- Fill is the same silhouette made solid, with details cut out. An icon with nothing to fill gets a 2.5 line instead, and so may the main line beside a solid part (`key`, `wand`).
- When rules conflict: recognisable first, then readable at 16 px, then consistent, then distinctive.
- Draw from the object. Do not trace or adapt another set.
- Logos keep their owner's shape and proportions, so they have no crisp corner and may have less space between parts.

```sh
npm run preview -- trash home      # preview.html, large and at real sizes
npm run similarity -- trash home   # the closest icons in six other sets, to judge by eye
```

## Help and versions

- [Help and feedback](https://github.com/BrishStack/.github/blob/main/SUPPORT.md): tell us how it went, also when nothing broke
- [Versions](https://github.com/BrishStack/.github/blob/main/VERSIONING.md), [compatibility](https://github.com/BrishStack/.github/blob/main/COMPATIBILITY.md) and the [roadmap](https://github.com/BrishStack/.github/blob/main/ROADMAP.md)
- [Security](https://github.com/BrishStack/.github/blob/main/SECURITY.md): report a problem in private
- [Contributing](https://github.com/BrishStack/.github/blob/main/CONTRIBUTING.md) and [who decides](https://github.com/BrishStack/.github/blob/main/GOVERNANCE.md)

## License

[MIT](LICENSE) for the code and our own icons. The `brand-*` logos are not covered: they belong to their owners, who do not endorse this package. See [BRANDS.md](BRANDS.md).
