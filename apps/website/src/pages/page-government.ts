import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@material/web/icon/icon.js';

@customElement('page-government')
export class PageGovernment extends LitElement {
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

    .policy-boxes {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 32px;
      margin-bottom: 64px;
    }

    .policy-box {
      background: var(--md-sys-color-surface-variant);
      padding: 32px;
      border-radius: 16px;
      border-left: 6px solid var(--md-sys-color-primary);
    }

    .policy-box h2 {
      font-family: var(--md-sys-typescale-headline-small-font);
      color: var(--md-sys-color-on-surface);
      margin-top: 0;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .policy-box p {
      font-family: var(--md-sys-typescale-body-large-font);
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.6;
      margin: 0;
    }

    .faq-container {
      margin-top: 64px;
      max-width: 800px;
    }

    .faq-container h2 {
      font-family: var(--md-sys-typescale-headline-large-font);
      color: var(--md-sys-color-primary);
      margin-bottom: 32px;
    }

    .faq-item {
      margin-bottom: 32px;
      padding-bottom: 32px;
      border-bottom: 1px solid var(--md-sys-color-outline-variant);
    }

    .faq-item:last-child {
      border-bottom: none;
    }

    .faq-item h3 {
      font-family: var(--md-sys-typescale-title-large-font);
      color: var(--md-sys-color-on-surface);
      margin-top: 0;
      margin-bottom: 16px;
    }

    .faq-item p {
      font-family: var(--md-sys-typescale-body-large-font);
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.6;
      margin: 0;
    }
  `;

  render() {
    return html`
      <h1>Zero-Fraud Compliance & Union Deconfliction</h1>
      <p class="lead">
        Legislating a massive civic maintenance initiative demands absolute financial predictability. The CRTR platform eliminates payroll fraud and rigorously protects organized labor.
      </p>

      <div class="policy-boxes">
        <div class="policy-box">
          <h2><md-icon>shield</md-icon> The Zero-Cost Audit</h2>
          <p>
            State agencies hate administrative overhead. Instead of building an expensive, centralized SQL database that requires constant maintenance and auditing to authorize tax dollars, CRTR utilizes a self-verifying, peer-to-peer <strong>civic ledger</strong>. Authorized field rangers confirm attendance using biometric checkpoints. The protocol writes an immutable digital receipt that natively guarantees mathematically zero fraud. The Department of Revenue pays absolutely zero for auditing.
          </p>
        </div>
        
        <div class="policy-box">
          <h2><md-icon>construction</md-icon> Union Deconfliction</h2>
          <p>
            Does this replace skilled city workers? <strong>Absolutely not.</strong> CRTR is strictly engineered for <em>triage mobilization</em>. Missions are explicitly limited to low-skill, high-volume manual labor requiring no power tools or critical trades (e.g., removing invasive ivy, bagging litter). By mobilizing citizens to clear the backlog, highly-skilled union crews are finally unblocked to focus entirely on specialized mechanical and structural repairs.
          </p>
        </div>
      </div>

      <div class="faq-container">
        <h2>Legislative FAQ</h2>
        
        <div class="faq-item">
          <h3>Does the state bear the liability for tax-credit fraud?</h3>
          <p>
            No. The cryptographic audit trail enforces strict access control. Because corporate volunteers are verified via hardware biometrics directly on-site with a certified supervisor, "ghost shifts" and manipulated timecards are mathematically impossible.
          </p>
        </div>

        <div class="faq-item">
          <h3>Are there variable bidding rates or surge pricing?</h3>
          <p>
            Never. Bidding creates equity issues and unpredictable budget spiraling. Every single hour logged on the CRTR network generates a flat, standardized tax credit strictly pegged to the local regional minimum wage formula. Predictability is our core tenet.
          </p>
        </div>

        <div class="faq-item">
          <h3>Is the state locked into proprietary software vendor contracts?</h3>
          <p>
            No. This is an open-source public utility released under the AGPL-3.0 license. The taxpayer owns the software architecture governing the audits. It requires zero venture-capital backing or vendor lock-in to maintain its longevity. 
          </p>
        </div>
      </div>
    `;
  }
}
