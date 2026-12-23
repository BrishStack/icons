import { createIcon } from './core/create.js';
import { hasIcon, onRegister } from './core/registry.js';

// On a server there is no HTMLElement: importing this file there does nothing.
const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

/**
 * `<bs-icon name="trash" variant="fill" size="20" stroke-width="1.5" label="Delete" flip>`: draws a
 * registered icon as its child, and follows its attributes. It stays empty until the icon is registered.
 */
export class BsIconElement extends Base {
  static observedAttributes = ['name', 'variant', 'size', 'stroke-width', 'label', 'flip'];
  #stop: (() => void) | undefined;

  connectedCallback(): void {
    this.#stop = onRegister((name) => {
      if (name === this.getAttribute('name')) this.#draw();
    });
    this.#draw();
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = undefined;
  }

  attributeChangedCallback(): void {
    if (this.#stop) this.#draw();
  }

  #draw(): void {
    const name = this.getAttribute('name') ?? '';
    // No warning for an unknown name: it may be registered later.
    if (!hasIcon(name)) {
      this.replaceChildren();
      return;
    }
    const width = this.getAttribute('stroke-width');
    this.replaceChildren(
      createIcon(name, {
        variant: this.getAttribute('variant') === 'fill' ? 'fill' : 'stroke',
        size: this.getAttribute('size') ?? undefined,
        strokeWidth: width ? Number(width) : undefined,
        label: this.getAttribute('label') ?? undefined,
        flip: this.hasAttribute('flip'),
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'bs-icon': BsIconElement;
  }
}

if (globalThis.customElements && !customElements.get('bs-icon')) customElements.define('bs-icon', BsIconElement);
