import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import QRCode from 'qrcode-svg';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';


@customElement('crtr-qr-generator')
export class CrtrQrGenerator extends LitElement {
  @property({ type: String }) payload = '';

  static styles = [
    
    css`
      :host {
        display: block;
        background-color: #FFFFFF; /* High contrast hardcoded to ensure scanning */
        border-radius: var(--md-sys-shape-corner-medium);
        padding: 16px;
        box-shadow: var(--md-sys-elevation-2);
        max-width: fit-content;
        margin: 0 auto;
      }
      .qr-container {
        display: flex;
        justify-content: center;
        align-items: center;
      }
      svg {
        width: 100%;
        height: 100%;
        max-width: 256px;
        max-height: 256px;
      }
      .empty-state {
        color: #333333; /* Dark gray for contrast */
        font-family: var(--md-sys-typescale-font-family-plain);
        padding: 32px;
        text-align: center;
      }
    `
  ];

  render() {
    if (!this.payload) {
      return html`<div class="empty-state">Awaiting payload...</div>`;
    }

    try {
      const qr = new QRCode({
        content: this.payload,
        padding: 0,
        width: 256,
        height: 256,
        color: "#000000",
        background: "#FFFFFF",
        ecl: "M" // Medium error correction is sufficient for standard receipts
      });

      const svgString = qr.svg();
      return html`<div class="qr-container">${unsafeHTML(svgString)}</div>`;
    } catch (e) {
      console.error("Generator Error", e);
      return html`<div class="empty-state" style="color: red;">Error generating QR</div>`;
    }
  }
}
