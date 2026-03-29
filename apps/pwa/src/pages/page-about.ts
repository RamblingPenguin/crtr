import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('page-about')
export class PageAbout extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: 24px;
      font-family: var(--md-sys-typescale-font-family-system, system-ui);
      max-width: 800px;
      margin: 0 auto;
      line-height: 1.6;
    }
    h1, h2 {
      color: var(--md-sys-color-primary);
    }
    .license-box {
      background: var(--md-sys-color-surface-container);
      border-left: 4px solid var(--md-sys-color-tertiary);
      padding: 16px;
      border-radius: 0 8px 8px 0;
      margin: 24px 0;
    }
    a {
      color: var(--md-sys-color-primary);
      text-decoration: none;
      font-weight: 600;
    }
    a:hover {
      text-decoration: underline;
    }
  `;

  render() {
    return html`
      <h1>About CRTR</h1>
      <p>
        <strong>CRTR (Civic Resilience & Task Registry)</strong> is an offline-first 
        platform for civic maintenance and municipal coordination. It empowers citizens 
        and agencies to coordinate logistics transparently while unblocking municipal backlogs.
      </p>

      <div class="license-box">
        <h3 style="margin-top: 0;">Open Source License</h3>
        <p>This software is provided under the <strong>AGPL-3.0</strong> license.</p>
        <p>
          <a href="https://github.com/crtr-civic/crtr" target="_blank">View Source on GitHub</a>
        </p>
      </div>

      <h2>Architecture Highlights</h2>
      <ul>
        <li><strong>Platform is the Framework</strong>: CRTR prefers native DOM APIs, WebAuthn, and Lit Web Components over heavy frameworks.</li>
        <li><strong>Offline-First Resilience</strong>: Designed to work outdoors in rural parks with minimal connectivity.</li>
        <li><strong>Bipartisan Branding</strong>: Modeled via "Crater & Canopy" design attributes to maximize equitable state legislative access.</li>
      </ul>
    `;
  }
}
