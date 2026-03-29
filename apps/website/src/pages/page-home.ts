import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/icon/icon.js';

@customElement('page-home')
export class PageHome extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    section {
      padding: 100px 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .hero {
      border-bottom: 1px solid var(--md-sys-color-surface-variant);
    }

    h1 {
      font-family: var(--md-sys-typescale-display-large-font);
      font-size: clamp(2.5rem, 5vw, 4rem);
      font-weight: 700;
      line-height: 1.1;
      max-width: 800px;
      margin-bottom: 24px;
      color: var(--md-sys-color-primary);
      letter-spacing: -0.02em;
    }

    .hero p {
      font-family: var(--md-sys-typescale-body-large-font);
      font-size: clamp(1.125rem, 2vw, 1.5rem);
      max-width: 650px;
      color: var(--md-sys-color-on-surface-variant);
      margin-bottom: 48px;
    }

    .cta-container {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      justify-content: center;
    }

    md-filled-button, md-outlined-button {
      --md-filled-button-container-height: 56px;
      --md-outlined-button-container-height: 56px;
      font-size: 1.125rem;
      padding: 0 16px;
    }

    .protocol-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 40px;
      width: 100%;
      margin-top: 64px;
      text-align: left;
    }

    .step {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding: 32px;
      background: var(--md-sys-color-surface-variant);
      border-radius: 16px;
    }

    .icon-container {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
      margin-bottom: 24px;
    }

    md-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .step h3 {
      font-family: var(--md-sys-typescale-title-large-font);
      font-size: var(--md-sys-typescale-title-large-size);
      font-weight: 600;
      margin-bottom: 12px;
      color: var(--md-sys-color-on-surface);
    }

    .step p {
      font-family: var(--md-sys-typescale-body-medium-font);
      font-size: var(--md-sys-typescale-body-medium-size);
      line-height: var(--md-sys-typescale-body-medium-line-height);
      color: var(--md-sys-color-on-surface-variant);
      margin: 0;
    }

    .roi-section {
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
      border-radius: 24px;
      padding: 80px 48px;
      margin-top: 40px;
    }

    .roi-section h2 {
      font-family: var(--md-sys-typescale-headline-large-font);
      font-size: var(--md-sys-typescale-headline-large-size);
      color: var(--md-sys-color-primary);
      margin-bottom: 24px;
    }
  `;

  render() {
    return html`
      <section class="hero">
        <div style="color: var(--md-sys-color-secondary); font-family: var(--md-sys-typescale-label-large-font); font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 24px;">
          The Civic Resilience & Task Registry
        </div>
        <h1>Clear the Backlog.<br>Earn the Credit.</h1>
        <p>
          CRTR is a modernized, cryptographic civic action protocol. We incentivize 
          protected weekday corporate leave to maintain Oregon's infrastructure.
        </p>
        
        <div class="cta-container">
          <md-filled-button href="https://pwa.crtr.oregon.gov" target="_blank">
            Access the Field App
          </md-filled-button>
          <md-outlined-button href="#/government">
            Read the Policy Brief
          </md-outlined-button>
        </div>
      </section>

      <section>
        <h2 style="font-family: var(--md-sys-typescale-headline-large-font); font-size: clamp(2rem, 3vw, 2.5rem); margin-bottom: 16px;">The Protocol of Trust</h2>
        <p style="font-size: 1.125rem; max-width: 600px; color: var(--md-sys-color-on-surface-variant)">An end-to-end civic architecture guaranteeing 300% taxpayer ROI through zero-fraud compliance.</p>
        
        <div class="protocol-grid">
          <div class="step">
            <div class="icon-container">
              <md-icon>post_add</md-icon>
            </div>
            <h3>1. Target the Triage</h3>
            <p>Municipalities securely publish scheduled, low-skill triage tasks designed to unblock unioned public works crews.</p>
          </div>

          <div class="step">
            <div class="icon-container">
              <md-icon>fingerprint</md-icon>
            </div>
            <h3>2. Biometric Check-In</h3>
            <p>Corporate volunteers check in securely on-site using device-native hardware biometric verification (FaceID / TouchID).</p>
          </div>

          <div class="step">
            <div class="icon-container">
              <md-icon>verified_user</md-icon>
            </div>
            <h3>3. Cryptographic Audit</h3>
            <p>A certified official verifies the hours. The protocol writes an immutable digital receipt directly to a decentralized civic ledger.</p>
          </div>

          <div class="step">
            <div class="icon-container">
              <md-icon>account_balance</md-icon>
            </div>
            <h3>4. Tax Credit Offset</h3>
            <p>The state automatically issues a minimum-wage pegged tax credit to the sponsoring employer. Zero manual bureaucracy.</p>
          </div>
        </div>

        <div class="roi-section">
          <h2>Why It Matters</h2>
          <p style="font-size: 1.25rem; max-width: 800px; margin: 0 auto 32px; line-height: 1.6;">
            The current weekend volunteer model forces a civic tax on working Oregonians and leaves massive gaps in weekday municipal maintenance. The CRTR Protocol unlocks the corporate labor pool when it matters most.
          </p>
          <md-filled-button href="#/crisis">Read the Infrastructure Crisis Report</md-filled-button>
        </div>
      </section>
    `;
  }
}
