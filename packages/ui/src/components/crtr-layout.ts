/**
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * `<crtr-layout>` — App Shell Layout Component
 *
 * Provides the outermost structural scaffold for CRTR applications.
 * Three named slots: header, default (main content), and footer.
 * Responsive, centered, and capped at 80rem max-width.
 *
 * @module
 */
import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';


/**
 * App shell layout component.
 *
 * @slot header - Top-level navigation or app bar content.
 * @slot - Default slot for the main page content.
 * @slot footer - Footer content (attribution, links, etc.).
 * @csspart container - The max-width inner wrapper.
 */
@customElement('crtr-layout')
export class CrtrLayout extends LitElement {
  static override styles = [
    
    css`
      :host {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
        min-height: 100dvh;
        background-color: var(--md-sys-color-surface);
        color: var(--md-sys-color-on-surface);
        font-family: var(--md-sys-typescale-body-large-font);
        font-size: var(--md-sys-typescale-body-large-size);
        line-height: var(--md-sys-typescale-body-large-line-height);
        letter-spacing: var(--md-sys-typescale-body-large-tracking);
        transition: background-color var(--md-sys-motion-duration-medium2) var(--md-sys-motion-easing-standard),
                    color var(--md-sys-motion-duration-medium2) var(--md-sys-motion-easing-standard);
      }

      .container {
        display: flex;
        flex-direction: column;
        flex: 1;
        width: 100%;
        max-width: 80rem;
        margin-inline: auto;
        padding-inline: 1rem;
        box-sizing: border-box;
      }

      @media (min-width: 48rem) { .container { padding-inline: 1.5rem; } }
      @media (min-width: 64rem) { .container { padding-inline: 2rem; } }

      header {
        position: sticky;
        top: 0;
        z-index: 1;
        background-color: var(--md-sys-color-surface-container);
        border-block-end: 1px solid var(--md-sys-color-outline-variant);
      }

      .header-inner {
        width: 100%;
        max-width: 80rem;
        margin-inline: auto;
        padding-inline: 1rem;
        box-sizing: border-box;
      }

      @media (min-width: 48rem) { .header-inner { padding-inline: 1.5rem; } }
      @media (min-width: 64rem) { .header-inner { padding-inline: 2rem; } }

      main { flex: 1; }

      footer {
        border-block-start: 1px solid var(--md-sys-color-outline-variant);
        background-color: var(--md-sys-color-surface-container-low);
      }

      .footer-inner {
        width: 100%;
        max-width: 80rem;
        margin-inline: auto;
        padding: 1rem;
        box-sizing: border-box;
        font-size: var(--md-sys-typescale-body-small-size);
        line-height: var(--md-sys-typescale-body-small-line-height);
        color: var(--md-sys-color-on-surface-variant);
      }

      @media (min-width: 48rem) { .footer-inner { padding-inline: 1.5rem; } }
      @media (min-width: 64rem) { .footer-inner { padding-inline: 2rem; } }
    `,
  ];

  protected override render() {
    return html`
      <header>
        <div class="header-inner">
          <slot name="header"></slot>
        </div>
      </header>
      <div class="container" part="container">
        <main><slot></slot></main>
      </div>
      <footer>
        <div class="footer-inner">
          <slot name="footer"></slot>
        </div>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'crtr-layout': CrtrLayout;
  }
}
