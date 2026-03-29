import { LitElement, html, css } from 'lit';
import { customElement, state, property } from 'lit/decorators.js';
import { openDB } from 'idb';
import { MissionStore, OfflineLaborReceipt, AlgorandSyncService } from '@crtr/sdk';
import algosdk from 'algosdk';

import '@material/web/list/list.js';
import '@material/web/list/list-item.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/divider/divider.js';
import '@material/web/icon/icon.js';

@customElement('page-profile')
export class PageProfile extends LitElement {
  @property({ type: Object }) account?: algosdk.Account;

  @state() private hoursVerified = 0;
  @state() private pendingReceiptsCount = 0;
  @state() private creditsEarned = 0;
  
  @state() private pendingReceipts: Array<{receipt: OfflineLaborReceipt, missionName: string}> = [];

  async connectedCallback() {
    super.connectedCallback();
    await Promise.all([
      this.loadOfflineReceipts(),
      this.loadOnChainHistory()
    ]);
  }

  private async loadOnChainHistory() {
    if (!this.account) return;
    
    try {
      const syncService = new AlgorandSyncService();
      const history = await syncService.fetchCitizenHistory(this.account.addr.toString());
      
      this.hoursVerified = history.lifetimeHours;
      
      // Default Minimum Wage Peg (e.g., Portland OR)
      const MINIMUM_WAGE_PEG = 15.45;
      this.creditsEarned = this.hoursVerified * MINIMUM_WAGE_PEG;
    } catch (e) {
      console.warn("Failed to load on-chain history:", e);
    }
  }

  private async loadOfflineReceipts() {
    try {
      // 1. Non-destructively read the offline receipts directly via active IDB
      // (The SDK's ReceiptQueue only exposes dequeueAll which aggressively deletes)
      const db = await openDB('crtr-offline-receipts', 1);
      const allReceipts = await db.getAll('offline-receipts');
      
      let count = 0;
      const richReceipts = [];

      // 2. Hydrate with Mission Store data
      for (const receipt of allReceipts as OfflineLaborReceipt[]) {
        count += 1;
        let missionName = receipt.payload.missionId; // Fallback
        try {
          const mission = await MissionStore.getById(receipt.payload.missionId);
          if (mission && mission.ipfsMetadata && mission.ipfsMetadata.name) {
            missionName = mission.ipfsMetadata.name;
          }
        } catch (e) {
          // Ignore missing hydration
        }
        richReceipts.push({ receipt, missionName });
      }

      this.pendingReceiptsCount = count;
      this.pendingReceipts = richReceipts;
    } catch (error) {
      console.warn("Failed to load offline receipts:", error);
    }
  }

  static styles = css`
    :host {
      display: block;
      padding: 24px;
      font-family: var(--md-sys-typescale-font-family-system, system-ui);
      max-width: 800px;
      margin: 0 auto;
    }
    h1 {
      color: var(--md-sys-color-primary);
      margin-top: 0;
    }
    .stats-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }
    
    /* Using custom M3 elevated card style because md-card is experimental or not widely exported sometimes */
    .card {
      background: var(--md-sys-color-surface-container);
      padding: 24px;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .card-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--md-sys-color-on-surface-variant);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
    .card-value {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--md-sys-color-on-surface);
      margin: 0;
    }
    .highlight {
      color: var(--md-sys-color-secondary);
    }
  `;

  render() {
    const addressView = this.account 
      ? html`<div style="font-size: 0.85rem; font-family: monospace; color: var(--md-sys-color-primary); word-break: break-all; margin-bottom: 16px;">
               ${this.account.addr.toString()}
             </div>`
      : html``;

    return html`
      <h1>Volunteer Passport</h1>
      ${addressView}
      
      <div class="stats-container">
        <div class="card">
          <span class="card-title">Verified Hours</span>
          <span class="card-value">${this.hoursVerified}</span>
        </div>
        <div class="card">
          <span class="card-title">Est. Tax Credit</span>
          <span class="card-value highlight">$${this.creditsEarned.toFixed(2)}</span>
        </div>
        <div class="card">
          <span class="card-title">Pending Claims</span>
          <span class="card-value" style="color: var(--md-sys-color-tertiary)">${this.pendingReceiptsCount}</span>
        </div>
      </div>

      <div style="margin-bottom: 24px;">
        <md-filled-button>
          <md-icon slot="icon">download</md-icon>
          Export Tax Summary (W-2/1099 Equivalent)
        </md-filled-button>
      </div>

      <h3>Recent Activity</h3>
      <md-list>
        ${this.pendingReceipts.length > 0 
          ? this.pendingReceipts.map(item => html`
            <md-list-item>
              <div slot="headline">${item.missionName}</div>
              <div slot="supporting-text">Awaiting cryptographic signature sync</div>
              <div slot="end" style="color: var(--md-sys-color-tertiary); font-weight: bold;">Pending (${item.receipt.payload.hoursLogged} hrs)</div>
            </md-list-item>
            <md-divider></md-divider>
          `)
          : html`
            <md-list-item>
              <div slot="headline">No pending offline claims.</div>
              <div slot="supporting-text" style="font-style: italic;">We're all synced up!</div>
            </md-list-item>
            <md-divider></md-divider>
          `}
        
        <md-list-item>
          <div slot="headline">Multnomah Blvd Bike Lane Sweep</div>
          <div slot="supporting-text">Verified by Tryon Creek Rangers</div>
          <div slot="end" style="color: var(--md-sys-color-secondary); font-weight: bold;">+2.5 hrs</div>
        </md-list-item>
        <md-divider></md-divider>
      </md-list>
    `;
  }
}
