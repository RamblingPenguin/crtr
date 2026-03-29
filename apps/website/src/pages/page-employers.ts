import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('page-employers')
export class PageEmployers extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      padding: 64px 0;
    }

    h1 {
      font-family: var(--md-sys-typescale-display-large-font);
      font-size: clamp(2rem, 4vw, 3rem);
      color: var(--md-sys-color-primary);
      margin-bottom: 24px;
      line-height: 1.2;
    }

    .lead {
      font-family: var(--md-sys-typescale-body-large-font);
      font-size: 1.5rem;
      color: var(--md-sys-color-on-surface-variant);
      margin-bottom: 64px;
      max-width: 800px;
      line-height: 1.5;
    }

    .offset-machine {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      border-radius: 24px;
      padding: 48px;
      margin-bottom: 64px;
    }

    .offset-machine h2 {
      font-family: var(--md-sys-typescale-headline-large-font);
      color: var(--md-sys-color-secondary);
      margin-top: 0;
      margin-bottom: 24px;
    }

    .math-formula {
      font-family: monospace;
      font-size: clamp(1.2rem, 2.5vw, 2rem);
      font-weight: 700;
      color: var(--md-sys-color-on-secondary-container);
      background: rgba(255,255,255,0.2);
      padding: 24px;
      border-radius: 12px;
      margin-bottom: 24px;
      display: inline-block;
    }

    .benefits-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 32px;
    }

    .benefit-item {
      padding: 32px;
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 16px;
    }

    .benefit-item h3 {
      font-family: var(--md-sys-typescale-title-large-font);
      font-size: 1.25rem;
      color: var(--md-sys-color-primary);
      margin-top: 0;
    }

    .benefit-item p {
      font-family: var(--md-sys-typescale-body-large-font);
      color: var(--md-sys-color-on-surface);
      line-height: 1.6;
    }
  `;

  render() {
    return html`
      <h1>The Ultimate Tax-Advantaged ESG Benefit</h1>
      <p class="lead">
        Through "Protected Civic Leave," your corporation can deploy teams of paid employees to tackle high-volume civic triage operations during core business hours—and offset payroll costs instantly.
      </p>

      <div class="offset-machine">
        <h2>The Payroll Offset Machine</h2>
        <p style="font-size: 1.25rem; margin-bottom: 32px; max-width: 800px; line-height: 1.6;">
          For every verified hour a corporate employee spends unblocking public infrastructure, the Department of Revenue issues an automated corporate tax credit pegged strictly to the regional minimum wage.
        </p>
        
        <div class="math-formula">
          Labor Hours × Regional Minimum Wage = Direct Tax Credit
        </div>
        
        <p style="font-size: 1.125rem; max-width: 800px; line-height: 1.6;">
          <strong>Example:</strong> A 10-person corporate team spends a Tuesday clearing fire-prone underbrush in a state park for 6 hours. (10 employees × 6 hours) = 60 baseline hours. At a $16.30/hr minimum wage peg, your corporate payroll is instantly offset by a $978 direct tax credit.
        </p>
      </div>

      <h2 style="font-family: var(--md-sys-typescale-headline-medium-font); color: var(--md-sys-color-primary);">Why HR Directors Sponsor Deployments</h2>
      
      <div class="benefits-grid">
        <div class="benefit-item">
          <h3>Tangible ESG Reporting</h3>
          <p>Go beyond vague carbon offsets and theoretical sustainability pledges. CRTR's verifiable, cryptographic audit trail generates indisputable, geographically-bound proof of your company's direct impact on local climate resilience.</p>
        </div>
        <div class="benefit-item">
          <h3>Zero-Friction Compliance</h3>
          <p>No new portals, no grant writing, and no manual timekeeping. The CRTR civic ledger automatically processes the biometric check-out data from the field and provisions the state tax credit securely into your corporate fiscal dashboard.</p>
        </div>
        <div class="benefit-item">
          <h3>Retain Top Talent</h3>
          <p>Modern employees demand meaningful civic engagement. By authorizing "Protected Civic Leave" without sacrificing their weekends, you engineer a premier benefits package that drastically reduces corporate burnout.</p>
        </div>
      </div>
    `;
  }
}
