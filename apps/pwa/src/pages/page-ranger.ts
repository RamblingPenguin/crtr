import { LitElement, html, css } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';
import algosdk from 'algosdk';

import '@crtr/ui/components/crtr-qr-scanner.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/button/filled-button.js';
import '@material/web/icon/icon.js';
import { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field.js';

import { ReceiptQueue, OfflineLaborReceipt } from '@crtr/sdk';

@customElement('page-ranger')
export class PageRanger extends LitElement {
  @property({ type: Object }) account: algosdk.Account | null = null;
  
  @query('#mission-id') private missionIdField!: MdOutlinedTextField;
  @query('#hours') private hoursField!: MdOutlinedTextField;
  
  @state() private successMessage = '';
  @state() private activeScan = false;

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      padding: 24px;
      gap: 24px;
      max-width: 600px;
      margin: 0 auto;
      font-family: var(--md-sys-typescale-font-family-system);
    }
    h2 {
      margin: 0 0 8px 0;
      color: var(--md-sys-color-primary);
    }
    p.subtitle {
      margin: 0 0 24px 0;
      color: var(--md-sys-color-on-surface-variant);
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: var(--md-sys-color-surface-container);
      padding: 24px;
      border-radius: var(--md-sys-shape-corner-large);
    }
    .success-card {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      padding: 32px 24px;
      border-radius: var(--md-sys-shape-corner-large);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 16px;
    }
    md-filled-button {
      --md-sys-typescale-label-large-size: 1.1rem;
      min-height: 56px;
    }
  `;

  private async onQrDetected(e: CustomEvent) {
    // 1. Extract scanned Volunteer public key from the UI event completely offline
    const citizenAddress = e.detail;
    if (!citizenAddress || !this.account) return;

    const missionId = this.missionIdField.value?.trim();
    const hours = parseFloat(this.hoursField.value || '0');

    if (!missionId) {
      alert("Please enter a valid Mission ID before scanning.");
      this.activeScan = false;
      return;
    }

    if (hours <= 0) {
      alert("Please enter valid hours logged.");
      this.activeScan = false;
      return;
    }

    // 2. Wrap state transition payload
    const payload = {
      missionId,
      citizenAddress,
      hoursLogged: hours,
      timestamp: Date.now()
    };

    // 3. Serialize to deterministically verifiable byte array
    const encoder = new TextEncoder();
    const payloadBytes = encoder.encode(JSON.stringify(payload));

    // 4. Ed25519 Cryptographic Signature offline leveraging the Ranger's passed-down 
    //    WebAuthn Secure Session Passkey
    const agencySignature = algosdk.signBytes(payloadBytes, this.account.sk);

    // 5. Construct Formal SDK Receipt object compliant w/ schema
    const receipt: OfflineLaborReceipt = {
      payload,
      agencySignature
    };

    // 6. Push to internal offline indexedDB wrapper for state persistence
    try {
      await ReceiptQueue.enqueue(receipt);
      this.activeScan = false;
      this.successMessage = `Verified ${hours} hours for volunteer ${citizenAddress.slice(0, 8)}...`;
      
      // Auto-clear success message for next scan
      setTimeout(() => {
        this.successMessage = '';
        if (this.hoursField) {
          this.hoursField.value = ''; // clear hours to prevent accidental duplicates
        }
      }, 5000);
      
    } catch (err) {
      console.error("Queue enqueue failed", err);
      alert("Failed to securely store cryptographic receipt offline.");
    }
  }

  private toggleScanner() {
    this.activeScan = !this.activeScan;
    this.successMessage = '';
  }

  render() {
    if (!this.account) {
      return html`
        <div style="text-align: center; padding: 48px; color: var(--md-sys-color-error);">
          <md-icon style="font-size: 48px;">gpp_bad</md-icon>
          <p>Hardware Security Key required for Ranger duties.</p>
        </div>
      `;
    }

    return html`
      <h2>Verification Handshake</h2>
      <p class="subtitle">Securely log volunteer hours deep in the field completely offline.</p>
      
      ${this.successMessage ? html`
        <div class="success-card">
          <md-icon style="font-size: 64px; color: var(--md-sys-color-primary);">verified</md-icon>
          <div>
            <strong>Receipt Cryptographically Signed</strong><br/>
            ${this.successMessage}
          </div>
          <md-filled-button style="margin-top: 16px;" @click=${() => this.successMessage = ''}>
            <md-icon slot="icon">qr_code_scanner</md-icon>
            Log Another
          </md-filled-button>
        </div>
      ` : html`
        <div class="form-group">
          <md-outlined-text-field 
            id="mission-id"
            label="Service Request ID (Mission)"
            value="OR-PARKS-1001"
            type="text">
          </md-outlined-text-field>

          <md-outlined-text-field 
            id="hours"
            label="Hours Logged"
            type="number"
            min="0.5"
            step="0.5"
            value="4">
          </md-outlined-text-field>
          
          <md-filled-button @click=${this.toggleScanner} style="margin-top: 8px;">
            <md-icon slot="icon">${this.activeScan ? 'close' : 'qr_code_scanner'}</md-icon>
            ${this.activeScan ? 'Cancel Scan' : 'Scan Volunteer Passkey'}
          </md-filled-button>
        </div>
      `}

      ${this.activeScan ? html`
        <crtr-qr-scanner 
          @crtr-qr-detected=${this.onQrDetected}>
        </crtr-qr-scanner>
      ` : ''}
    `;
  }
}
