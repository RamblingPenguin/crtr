import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';

// Material Design 3
import '@material/web/tabs/tabs.js';
import '@material/web/tabs/primary-tab.js';
import '@material/web/list/list.js';
import '@material/web/list/list-item.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/icon/icon.js';
import '@material/web/divider/divider.js';

import algosdk from 'algosdk';

// CRTR UI System
import { themeStyles } from '@crtr/ui';
import '@crtr/ui'; // Ensures custom elements are registered

@customElement('page-admin')
export class PageAdmin extends LitElement {
  @state() private activeTab = 0;
  @state() private isProcessing = false;
  @state() private handoffAddress = '';

  @state() private pendingAgencies = [
    { id: 'req-01', name: 'Tryon Creek Trail Restorers', ein: '82-1234567', requestedPubKey: 'ALGO_9X2B...7F1C' },
    { id: 'req-02', name: 'Sellwood Neighborhood Assoc.', ein: '93-9876543', requestedPubKey: 'ALGO_3A4C...9E2D' }
  ];

  @state() private registeredAgencies = [
    { name: 'Portland PBOT (Test Node)', pubKey: 'ALGO_1B2C...3D4E', missionsActive: 4, isActive: true }
  ];

  static styles = [
    themeStyles,
    css`
      :host {
        display: block;
        padding: 24px;
        font-family: var(--md-sys-typescale-font-family-system, system-ui);
        max-width: 1200px;
        margin: 0 auto;
      }
      .dashboard-header {
        margin-bottom: 32px;
      }
      .danger-zone {
        padding: 24px;
        border: 1px solid var(--md-sys-color-error);
        border-radius: 16px;
        background: var(--md-sys-color-error-container);
        color: var(--md-sys-color-on-error-container);
      }
      .mono {
        font-family: monospace;
        color: var(--md-sys-color-primary);
      }
      .action-row {
        display: flex;
        gap: 16px;
        align-items: center;
        margin-top: 16px;
      }
      .content-area {
        padding-top: 24px;
      }
      crtr-card {
        margin-bottom: 16px;
      }
    `
  ];

  connectedCallback() {
    super.connectedCallback();
    this.fetchRegisteredAgencies();
  }

  private async fetchRegisteredAgencies() {
    try {
      // Live read to the BoxMap iterator using a public Algorand Indexer fallback
      const indexer = new algosdk.Indexer('', 'https://mainnet-idx.algonode.cloud', 443);
      const appID = 123456789; // Known CRTR App ID from SDK
      
      const boxResponse = await indexer.searchForApplicationBoxes(appID).do();
      
      // registeredAgencies boxes use the 32-byte public key as the name
      // activeMissions use "M-..." so we filter by exact length of 32
      const agencyBoxes = boxResponse.boxes.filter((box: any) => box.name.length === 32);

      const promises = agencyBoxes.map((box: any) => 
        indexer.lookupApplicationBoxByIDandName(appID, box.name).do()
      );
      const values = await Promise.all(promises);

      const liveAgencies = values.map((val: any, index: number) => {
        // Evaluate BoxMap<Address, boolean> (single boolean byte 0x01 = true)
        const isActive = val.value.length > 0 && val.value[0] === 1;
        const pubKeyBytes = agencyBoxes[index].name;
        const address = algosdk.encodeAddress(pubKeyBytes);

        return {
          name: 'Node ' + address.substring(0, 8) + '...',
          pubKey: address,
          missionsActive: isActive ? 1 : 0, // Fallback integer
          isActive
        };
      });

      if (liveAgencies.length > 0) {
        this.registeredAgencies = liveAgencies;
      }
    } catch (e) {
      console.warn('[Admin] Live indexer fetch failed, using fallback mock data.', e);
    }
  }

  private async approveAndFundAgency(pubKey: string, reqId: string) {
    this.isProcessing = true;
    try {
      console.log('[Root] Executing atomic group: Registering & Funding ' + pubKey);
      
      // Placeholder: SDK Transaction Builder wiring
      // const txn = await TransactionBuilder.buildRegisterAgency(pubKey);
      // await authWallet.signAndSend(txn);

      await new Promise(resolve => setTimeout(resolve, 2000));
      this.pendingAgencies = this.pendingAgencies.filter(a => a.id !== reqId);
      alert('Agency successfully registered on the AVM and funded with 2 ALGO.');
    } catch (e) {
      alert('Transaction failed. Ensure your Root Hardware Wallet is connected.');
    } finally {
      this.isProcessing = false;
    }
  }

  private async executeProtocolHandoff() {
    if (!this.handoffAddress || this.handoffAddress.length < 58) {
      alert('Invalid Algorand Address format.');
      return;
    }
    
    const confirmChoice = window.confirm(
      "CRITICAL WARNING: You are about to permanently transfer the Root Authority of the CRTR protocol. You will lose all ability to register agencies or pause the contract. This action cannot be undone. Proceed?"
    );

    if (confirmChoice) {
      // Secondary confirmation boundary for irreversible cryptoeconomic payload
      const finalSign = window.confirm(
        'FINAL WARNING: The payload signature is irreversible. Execute transferRootAuthority to ' + this.handoffAddress + '?'
      );

      if (!finalSign) return;

      this.isProcessing = true;
      console.log('[Root] TransactionBuilder.transferRootAuthority -> ' + this.handoffAddress);
      
      try {
        // Placeholder: SDK Transaction Builder wiring
        // const txn = await TransactionBuilder.buildTransferRootAuthority(this.handoffAddress);
        // await authWallet.signAndSend(txn);
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        alert('Handoff Complete. You are no longer the Root Authority.');
        this.handoffAddress = '';
      } catch (err: any) {
        alert('Transaction failed: ' + (err.message || 'Unknown error'));
      } finally {
        this.isProcessing = false;
      }
    }
  }

  render() {
    return html`
      <div class="dashboard-header">
        <h1 style="margin: 0;">Protocol Control Center</h1>
        <p style="color: var(--md-sys-color-on-surface-variant);">
          Logged in as: <span class="mono">Root Authority (Shadow Bootstrapper)</span>
        </p>
      </div>

      <md-tabs @change="${(e: any) => this.activeTab = e.target.activeTabIndex}">
        <md-primary-tab>Pending Intake</md-primary-tab>
        <md-primary-tab>Network Health</md-primary-tab>
        <md-primary-tab>Governance (Handoff)</md-primary-tab>
      </md-tabs>

      <div class="content-area" ?hidden="${this.activeTab !== 0}">
        <crtr-card>
          <h2>Pending Agency Approvals</h2>
          <md-list>
            ${this.pendingAgencies.map(agency => html`
              <md-list-item>
                <div slot="headline">${agency.name}</div>
                <div slot="supporting-text">
                  EIN: ${agency.ein} | PubKey: <span class="mono">${agency.requestedPubKey}</span>
                </div>
                <div slot="end">
                  <md-filled-button 
                    @click="${() => this.approveAndFundAgency(agency.requestedPubKey, agency.id)}"
                    ?disabled="${this.isProcessing}">
                    <md-icon slot="icon">check_circle</md-icon>
                    Approve & Fund
                  </md-filled-button>
                </div>
              </md-list-item>
              <md-divider></md-divider>
            `)}
          </md-list>
          ${this.pendingAgencies.length === 0 ? html`<p style="padding: 16px;">No pending requests.</p>` : ''}
        </crtr-card>
      </div>

      <div class="content-area" ?hidden="${this.activeTab !== 1}">
        <crtr-card>
          <h2>Active Protocol Nodes</h2>
          <md-list>
            ${this.registeredAgencies.map(agency => html`
              <md-list-item>
                <div slot="headline">${agency.name}</div>
                <div slot="supporting-text" class="mono">${agency.pubKey}</div>
                <div slot="end">
                  <div style="display: flex; gap: 12px; align-items: center;">
                    <strong>${agency.missionsActive} Active Missions</strong>
                    <crtr-badge variant="${agency.isActive ? 'success' : 'error'}">
                      ${agency.isActive ? 'Online' : 'Revoked'}
                    </crtr-badge>
                  </div>
                </div>
              </md-list-item>
              <md-divider></md-divider>
            `)}
          </md-list>
        </crtr-card>
      </div>

      <div class="content-area" ?hidden="${this.activeTab !== 2}">
        <div class="danger-zone">
          <h2 style="margin-top: 0;">State Handoff (Key Rotation)</h2>
          <p>
            Use this function ONLY when the State of Oregon (e.g., Dept of Revenue) has officially adopted the protocol and provisioned their enterprise multi-sig wallet. 
            Executing this will permanently revoke your ability to manage the \`registeredAgencies\` Box Map.
          </p>
          
          <div class="action-row">
            <md-outlined-text-field 
              label="New State Root Address" 
              style="flex-grow: 1;"
              .value="${this.handoffAddress}"
              @input="${(e: any) => this.handoffAddress = e.target.value}">
            </md-outlined-text-field>
            
            <md-filled-button 
              style="--md-sys-color-primary: var(--md-sys-color-error); --md-sys-color-on-primary: var(--md-sys-color-on-error);"
              @click="${this.executeProtocolHandoff}"
              ?disabled="${this.isProcessing || !this.handoffAddress}">
              <md-icon slot="icon">warning</md-icon>
              Execute Handoff
            </md-filled-button>
          </div>
        </div>
      </div>
    `;
  }
}
