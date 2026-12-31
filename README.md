<img src="https://raw.githubusercontent.com/BrishStack/icons/main/logo/icons-icon.svg" alt="" width="72" height="72">

# @brishstack/icons

304 original icons, each drawn as a line and as a solid shape, and 32 brand logos. For plain HTML and every framework, without dependencies.

[![npm version](https://img.shields.io/npm/v/@brishstack/icons)](https://www.npmjs.com/package/@brishstack/icons)
[![Checks](https://github.com/BrishStack/icons/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/BrishStack/icons/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/@brishstack/icons)](https://github.com/BrishStack/icons/blob/main/LICENSE)

[Documentation](https://icons.brishstack.com) · [Find an icon](https://icons.brishstack.com/docs/all) · [Get started](https://icons.brishstack.com/docs/start)

- **Two styles of every icon**, `stroke` and `fill`, with one crisp corner that makes the set its own.
- **Use them your way:** a custom element, JSX components, SVG text on a server, SVG files or a sprite.
- **Only what you use.** A bundler keeps the icons that you import and leaves out the rest.
- **Accessible.** Hidden from screen readers beside text, and named when you give a `label`.
- **Your own icons** work like ours, and icon data cannot carry a script.

## Install

```sh
npm install @brishstack/icons
```

## Use

### In HTML, and in any framework

```js
import { registerIcons } from '@brishstack/icons';
import '@brishstack/icons/element';
import { home, trash } from '@brishstack/icons/set';

registerIcons({ home, trash });
```

```html
<bs-icon name="trash" variant="fill" label="Delete"></bs-icon>
```

### As text or an element

```js
import { createIcon, renderIcon } from '@brishstack/icons';
import { trash } from '@brishstack/icons/set';

renderIcon(trash, { variant: 'fill', size: 20 }); // '<svg …>…</svg>', also on a server
document.querySelector('button').append(createIcon(trash, { label: 'Delete' }));
```

### In BrishStack JSX

```tsx
import { TrashIcon } from '@brishstack/icons/jsx';

<TrashIcon variant="fill" />
```

Icons take the size and the colour of the text around them. [The look](https://icons.brishstack.com/docs/look) lists every option.

## Guides

- [In HTML](https://icons.brishstack.com/docs/element), [in JSX](https://icons.brishstack.com/docs/jsx), [on a server](https://icons.brishstack.com/docs/server) and [as files](https://icons.brishstack.com/docs/files)
- [Your own icons](https://icons.brishstack.com/docs/own), and [how ours are drawn](https://icons.brishstack.com/docs/drawing)
- [Brand logos](https://icons.brishstack.com/docs/brands)

## Status

Version `0.x`: the API can still change in a minor release, and the [changelog](https://github.com/BrishStack/icons/blob/main/CHANGELOG.md) says how. Every change is tested in Chromium, Firefox and WebKit. See [versions](https://github.com/BrishStack/.github/blob/main/VERSIONING.md) and [compatibility](https://github.com/BrishStack/.github/blob/main/COMPATIBILITY.md).

## Help and contributing

- Questions, problems and ideas: [how to get help](https://github.com/BrishStack/.github/blob/main/SUPPORT.md)
- Security problems: [report them in private](https://github.com/BrishStack/.github/blob/main/SECURITY.md)
- Changes: [how to contribute](https://github.com/BrishStack/.github/blob/main/CONTRIBUTING.md)

## License

[MIT](https://github.com/BrishStack/icons/blob/main/LICENSE) for the code and our own icons. The `brand-*` logos are not covered: they belong to their owners, who do not endorse this package. Read [BRANDS.md](https://github.com/BrishStack/icons/blob/main/BRANDS.md) before you use one.
