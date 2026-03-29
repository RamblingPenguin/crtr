import { LitElement, html, css, nothing } from 'lit';
import { customElement, state, query } from 'lit/decorators.js';

import '@material/web/list/list.js';
import '@material/web/list/list-item.js';
import '@material/web/divider/divider.js';
import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/dialog/dialog.js';
import '@material/web/icon/icon.js';
import type { MdDialog } from '@material/web/dialog/dialog.js';
import type { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field.js';

import { themeStyles } from '@crtr/ui';
import '@crtr/ui'; // Ensures custom components are registered

import { AlgorandSyncService, type HydratedMission } from '@crtr/sdk';

@customElement('page-employer')
export class PageEmployer extends LitElement {
  
  @state() private activeMissions: HydratedMission[] = [];
  @state() private isSyncing = false;
  
  // Pending Employee Receipts mock data (as requested)
  @state() private employeeLogs = [
    { name: 'Jane Doe', task: 'Adopt-a-Spot (Clear Storm Drains)', hours: '8', verified: true },
    { name: 'John Smith', task: 'Downtown Cooling Center Intake', hours: '12', verified: true },
    { name: 'Invalid Entry Test', task: 'Rogue Data Attempt', hours: '-5', verified: true },
    { name: 'String Entry Test', task: 'Typo Entry', hours: 'four', verified: true }
  ];

  @state() private selectedMissionId: string | null = null;
  @query('md-dialog') private fundingModal!: MdDialog;
  @query('#hours-input') private hoursInput!: MdOutlinedTextField;

  private syncService = new AlgorandSyncService();
  
  // Oregon Minimum Wage for calculation (2024 Portland area reference approximation)
  private readonly MINIMUM_WAGE = 15.40;

  static styles = [
    themeStyles,
    css`
      :host {
        display: block;
        padding: 24px;
        font-family: var(--md-sys-typescale-font-family-system, system-ui);
        max-width: 900px;
        margin: 0 auto;
      }
      .hr-header {
        margin-bottom: 32px;
      }
      h1 {
        margin: 0;
        color: var(--md-sys-color-primary);
      }
      .subtitle {
        color: var(--md-sys-color-on-surface-variant);
        margin-top: 8px;
      }
      .table-container {
        margin-top: 24px;
      }
      .dashboard-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 24px;
        margin-top: 32px;
      }
      .aggregate-card {
        background: var(--md-sys-color-surface-container-high);
        color: var(--md-sys-color-on-surface);
        padding: 24px;
        border-radius: 16px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        border: 1px solid var(--md-sys-color-outline-variant);
      }
      .aggregate-card.verified {
        background: var(--md-sys-color-primary);
        color: var(--md-sys-color-on-primary);
        border: none;
      }
      .amount-display {
        font-size: 2.5rem;
        font-weight: 700;
        margin-top: 16px;
      }
      .modal-content {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding-top: 8px;
      }
    `
  ];

  async connectedCallback() {
    super.connectedCallback();
    await this.fetchNetworkMissions();
  }

  private async fetchNetworkMissions() {
    this.isSyncing = true;
    try {
      this.activeMissions = await this.syncService.syncActiveMissions();
    } catch (err) {
      console.error('Failed to sync missions:', err);
    } finally {
      this.isSyncing = false;
    }
  }

  private calculateProjectedCredit(): number {
    let totalValidHours = 0;
    
    for (const log of this.employeeLogs) {
      if (!log.verified) continue;
      
      const parsedHours = Number(log.hours);
      if (Number.isNaN(parsedHours) || !Number.isFinite(parsedHours)) continue;
      if (parsedHours <= 0) continue;
      
      totalValidHours += parsedHours;
    }
    
    return totalValidHours * this.MINIMUM_WAGE;
  }

  private openFundingModal(missionId: string) {
    this.selectedMissionId = missionId;
    if (this.hoursInput) this.hoursInput.value = '';
    this.fundingModal.show();
  }

  private closeFundingModal() {
    this.fundingModal.close();
    this.selectedMissionId = null;
  }

  private async handleSponsorSubmit() {
    if (!this.selectedMissionId || !this.hoursInput.value) return;
    
    const hours = Number(this.hoursInput.value);
    if (isNaN(hours) || hours <= 0) {
      alert('Please enter a valid number of hours.');
      return;
    }

    // In an actual execution, we would call draftAttachSponsorship from the SDK
    // import { draftAttachSponsorship } from '@crtr/sdk';
    // draftAttachSponsorship(client, this.selectedMissionId, 0, hours);

    console.log(`[Employer] Generating sponsorship payload matching ADR-0009 for ${this.selectedMissionId}: ${hours} hours allocated.`);
    
    this.closeFundingModal();
    alert(`Sponsorship transaction payload prepared for Mission ${this.selectedMissionId}`);
  }

  render() {
    const totalPendingCredit = this.calculateProjectedCredit();
    const pendingHoursSum = totalPendingCredit / this.MINIMUM_WAGE;

    // Based on ADR-0009: Tax Credit = Verified Hours × Regional Minimum Wage
    // MOCK: Verified On-Chain Hours Dashboard computation
    const verifiedOnChainHours = 120; // Hardcoded mock
    const totalVerifiedCredit = verifiedOnChainHours * this.MINIMUM_WAGE;

    return html`
      <div class="hr-header">
        <h1>Employer Civic Dashboard</h1>
        <div class="subtitle">Company: Local Coffee Roasters Inc. | EIN: 42-XXXXXXX</div>
      </div>

      <div class="dashboard-grid">
        <div class="aggregate-card">
          <h2 style="margin: 0; font-size: 1.25rem;">Pending Employee Receipts</h2>
          <p style="margin: 4px 0 0 0; opacity: 0.9;">
            ${pendingHoursSum} offline queue hours at $${this.MINIMUM_WAGE.toFixed(2)}/hr peg
          </p>
          <div class="amount-display" style="color: var(--md-sys-color-primary);">
            $${totalPendingCredit.toFixed(2)}
          </div>
        </div>

        <div class="aggregate-card verified">
          <h2 style="margin: 0; font-size: 1.25rem;">Verified On-Chain Tax Credit</h2>
          <p style="margin: 4px 0 0 0; opacity: 0.9;">
            ${verifiedOnChainHours} settled hours at $${this.MINIMUM_WAGE.toFixed(2)}/hr peg
          </p>
          <div class="amount-display">
            $${totalVerifiedCredit.toFixed(2)}
          </div>
        </div>
      </div>

      <crtr-card class="table-container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h3 style="margin: 0;">Active Municipal Missions</h3>
          <md-text-button @click=${this.fetchNetworkMissions} ?disabled=${this.isSyncing}>
            <md-icon slot="icon">refresh</md-icon>
            ${this.isSyncing ? 'Syncing Ledger...' : 'Refresh Network State'}
          </md-text-button>
        </div>
        
        <md-list>
          ${this.activeMissions.length === 0 && !this.isSyncing
            ? html`<md-list-item><div slot="headline">No active missions found on the network.</div></md-list-item>` 
            : nothing}
            
          ${this.activeMissions.map(mission => html`
            <md-list-item>
              <md-icon slot="start">explore</md-icon>
              <div slot="headline">${mission.ipfsMetadata?.name || 'Unknown Mission'}</div>
              <div slot="supporting-text">ID: ${mission.id}</div>
              <div slot="end" style="display: flex; align-items: center; gap: 16px;">
                <crtr-badge variant="success">Active</crtr-badge>
                <md-filled-button @click=${() => this.openFundingModal(mission.id)}>
                  Sponsor
                </md-filled-button>
              </div>
            </md-list-item>
            <md-divider></md-divider>
          `)}
        </md-list>
      </crtr-card>

      <!-- Sponsorship Funding Modal -->
      <md-dialog>
        <div slot="headline">Attach Sponsorship</div>
        <div slot="content" class="modal-content">
          <p style="margin: 0; color: var(--md-sys-color-on-surface-variant);">
            Pledging labor hours for Mission <strong>${this.selectedMissionId}</strong>. 
            All state tax credits are strictly pegged at <strong>$15.40/hr</strong> per ADR-0009 constraints.
          </p>
          <md-outlined-text-field 
            id="hours-input"
            label="Total Hours to Allocate" 
            type="number"
            min="1"
            supporting-text="Cannot be modified once settled on-chain">
          </md-outlined-text-field>
        </div>
        <div slot="actions">
          <md-text-button @click=${this.closeFundingModal}>Cancel</md-text-button>
          <md-filled-button @click=${this.handleSponsorSubmit}>Sign Payload</md-filled-button>
        </div>
      </md-dialog>
    `;
  }
}

