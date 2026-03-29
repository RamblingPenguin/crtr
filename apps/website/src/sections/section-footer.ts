import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@material/web/icon/icon.js';

@customElement('section-footer')
export class SectionFooter extends LitElement {
  static styles = css`
    :host {
      display: block;
      background: transparent;
      color: var(--md-sys-color-on-surface);
      padding: 48px 0;
      text-align: center;
    }

    .container {
      max-width: var(--content-max-width, 1200px);
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .brand {
      font-family: var(--md-sys-typescale-display-small-font);
      font-size: var(--md-sys-typescale-display-small-size);
      font-weight: 700;
      letter-spacing: 2px;
    }

    .tagline {
      font-family: var(--md-sys-typescale-body-medium-font);
      font-size: var(--md-sys-typescale-body-medium-size);
      color: var(--md-sys-color-surface-variant);
    }

    .links {
      display: flex;
      gap: 24px;
      margin-top: 16px;
    }

    a {
      color: var(--md-sys-color-primary);
      text-decoration: none;
      font-family: var(--md-sys-typescale-body-small-font);
      font-size: var(--md-sys-typescale-body-small-size);
      font-weight: 500;
      opacity: 0.8;
      transition: opacity 0.2s;
    }

    a:hover {
      opacity: 1;
      text-decoration: underline;
    }

    .license {
      font-family: var(--md-sys-typescale-body-small-font);
      font-size: var(--md-sys-typescale-body-small-size);
      color: var(--md-sys-color-outline-variant);
      margin-top: 32px;
      max-width: 600px;
      line-height: var(--md-sys-typescale-body-small-line-height);
    }
  `;

  render() {
    return html`
      <div class="container">
        <div class="brand">CRTR</div>
        <div class="tagline">Built for Oregon. Dedicated to the public domain.</div>
        
        <div class="links">
          <a href="https://github.com/ramblingpenguin/crtr" target="_blank">View Source on GitHub</a>
          <a href="#">Contact Us</a>
        </div>

        <div class="license">
          Copyright © ${new Date().getFullYear()} CRTR Protocol. 
          Released strictly under the AGPL-3.0 License to ensure it remains a 
          permanent, open-source public utility for local municipalities.
        </div>
      </div>
    `;
  }
}
