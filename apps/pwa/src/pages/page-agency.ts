import { LitElement, html, css } from 'lit';
import { customElement, state, property } from 'lit/decorators.js';
import algosdk from 'algosdk';

// Web Components (M3)
import '@material/web/button/filled-button.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/checkbox/checkbox.js';
import '@material/web/icon/icon.js';
import '@crtr/ui/components/crtr-card.js';
import { themeStyles } from '@crtr/ui';

// SDK Integrations (Decentralized State + IPFS)
import { 
  buildMissionPayload, 
  draftCreateMission, 
  CrtrRegistryClient,
  UserRoles
} from '@crtr/sdk';
// Temporary internal import as IpfsGateway is not explicitly requested via index yet, but assumed functional
import { IpfsGatewayService } from '@crtr/sdk/sync/ipfs-gateway-service.js';

@customElement('page-agency')
export class PageAgency extends LitElement {
  @property({ type: Object }) account?: algosdk.Account;
  @property({ type: Object }) roles?: UserRoles | null; // e.g. .stateAgent or .orgId

  @state() private missionTitle = '';
  @state() private description = '';
  @state() private durationHours = 4;
  @state() private expirationDate = '';
  
  @state() private lat = 0;
  @state() private long = 0;
  @state() private isRemote = false;

  @state() private isPublishing = false;
  
  private ipfsGateway = new IpfsGatewayService();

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
      .form-grid {
        display: flex;
        flex-direction: column;
        gap: 24px;
        margin-top: 24px;
      }
      .row {
        display: flex;
        gap: 16px;
      }
      .row > * {
        flex: 1;
      }
      h1 {
        color: var(--md-sys-color-primary);
        margin: 0 0 8px 0;
      }
      .subtitle {
        color: var(--md-sys-color-on-surface-variant);
        margin-bottom: 32px;
      }
      .gps-controls {
        display: flex;
        align-items: center;
        gap: 16px;
      }
    `
  ];

  private async handleLocate() {
    if (!navigator.geolocation) return alert('Geolocation unsupported.');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.lat = pos.coords.latitude;
        this.long = pos.coords.longitude;
      },
      (err) => {
        console.warn('GPS Denied. Manual entry required.', err);
      }
    );
  }

  private async submitMission() {
    if (!this.account) return alert('Session lost. Re-authenticate passkey.');
    if (!this.missionTitle || !this.description) return alert('Required fields missing.');

    this.isPublishing = true;
    try {
      // 1. Local Schema Serialization (JSON-LD / Open311 Protocol)
      const cachedAgencyId = this.roles?.affiliations?.find(a => a.type === 'agency')?.orgId || 'UNKNOWN_AGENCY';
      const draftPayload = buildMissionPayload({
        title: this.missionTitle,
        description: this.description,
        lat: this.lat,
        long: this.long,
        expectedDurationHours: this.durationHours,
        isRemote: this.isRemote,
        serviceCode: 'VOLUNTEER_DEPLOYMENT',
        agencyId: cachedAgencyId 
      });

      // 2. Off-Chain IPFS Bridge (Data Availability layer)
      const ipfsPointer = await this.ipfsGateway.uploadMissionDefinition(draftPayload);
      console.log('[Agency Command] IPFS Metadata successfully pinned ->', ipfsPointer);

      // 3. TealScript Application Client configuration
      // Setup the passkey-derived Ed25519 signer for the Client definition
      const signer = async (txns: algosdk.Transaction[], indexesToSign: number[]) => {
        return indexesToSign.map(idx => txns[idx].signTxn(this.account!.sk));
      };
      
      const client = new CrtrRegistryClient({
        resolveBy: 'id',
        id: 123456789, // Hypothetical Root CRTR App ID
        sender: { addr: this.account.addr, signer }
      } as any);

      // Calculate Unix expiration timeline securely
      const expTs = this.expirationDate ? Math.floor(new Date(this.expirationDate).getTime() / 1000) : 0;
      const uniqueMissionId = `M-${Date.now().toString(16)}`;

      // 4. Construct the unsigned AppCall
      console.log('[Agency Command] Building AppCall Payload -> createMission');
      const composer = draftCreateMission(
        client,
        draftPayload.open311!.agency_responsible,
        uniqueMissionId,
        expTs,
        ipfsPointer
      );

      // 5. Native Blockchain Execution
      // The composer natively understands to ping the sender's configured signer (our Passkey Wallet!).
      console.log('[Agency Command] Requesting WebAuthn Passkey signature and pushing to Algorand Box Storage...');
      const result = await composer.send();
      
      console.log('[Agency Command] Broadcast Complete! TxID:', result.txIds[0]);
      alert(`Mission broadcast to the ledger successfully! (TxID: ${result.txIds[0]})`);
      
      // Reset Form State
      this.missionTitle = '';
      this.description = '';
      this.isPublishing = false;

    } catch (err: any) {
      console.error('[Agency Command] Mission broadcasting failed:', err);
      alert('Transaction simulation failed: ' + (err.message || 'Unknown Algorand context boundary'));
      this.isPublishing = false;
    }
  }

  render() {
    return html`
      <div>
        <h1>Agency Command</h1>
        <div class="subtitle">Draft, sign, and broadcast certified active civic missions. Work records are decoupled from algorithmic funding availability.</div>
      </div>

      <crtr-card>
        <div class="form-grid">
          <md-outlined-text-field 
            label="Service Request Title" 
            .value="${this.missionTitle}"
            @input="${(e: any) => this.missionTitle = e.target.value}"
            required>
          </md-outlined-text-field>
          
          <md-outlined-text-field 
            label="Situation Description (Markdown allowed)" 
            type="textarea" rows="3"
            .value="${this.description}"
            @input="${(e: any) => this.description = e.target.value}"
            required>
          </md-outlined-text-field>

          <div class="row">
            <div class="gps-controls">
              <md-outlined-text-field 
                label="Latitude" type="number" 
                .value="${this.lat}" @input="${(e: any) => this.lat = Number(e.target.value)}">
              </md-outlined-text-field>
              <md-outlined-text-field 
                label="Longitude" type="number" 
                .value="${this.long}" @input="${(e: any) => this.long = Number(e.target.value)}">
              </md-outlined-text-field>
              <md-filled-button tonal @click="${this.handleLocate}">
                <md-icon slot="icon">my_location</md-icon> GPS
              </md-filled-button>
            </div>
          </div>

          <div class="row">
            <md-outlined-text-field 
              label="Expected Labor Hours" type="number" min="1"
              .value="${this.durationHours}"
              @input="${(e: any) => this.durationHours = Number(e.target.value)}">
            </md-outlined-text-field>
            
            <md-outlined-text-field 
              label="Expiration Deadline" type="datetime-local"
              .value="${this.expirationDate}"
              @input="${(e: any) => this.expirationDate = e.target.value}">
            </md-outlined-text-field>
          </div>

          <label style="display: flex; align-items: center; gap: 8px;">
            <md-checkbox 
              ?checked="${this.isRemote}"
              @change="${(e: any) => this.isRemote = e.target.checked}">
            </md-checkbox>
            <span>This is a Remote / Distributed operational task (Geofencing bounds disabled)</span>
          </label>

          <div style="display: flex; justify-content: flex-end; margin-top: 24px;">
            <md-filled-button @click="${this.submitMission}" ?disabled="${this.isPublishing}">
              <md-icon slot="icon">${this.isPublishing ? 'hourglass_empty' : 'backup'}</md-icon>
              ${this.isPublishing ? 'Signing off-chain...' : 'Sign & Broadcast Protocol'}
            </md-filled-button>
          </div>
        </div>
      </crtr-card>
    `;
  }
}
