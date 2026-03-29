import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';

// @crtr/sdk Integrations
import { AlgorandSyncService, HydratedMission } from '@crtr/sdk/sync/algorand-sync-service.js';
import { MissionStore } from '@crtr/sdk/db/mission-store.js';

// @crtr/ui Integrations 
// (Assumed exported from packages/ui/src/index.ts)
import '@crtr/ui/components/crtr-card.js';
import '@crtr/ui/components/crtr-badge.js';

// Local Map Component
import '../components/crtr-map.ts';

// Remaining M3 generic controls
import '@material/web/button/filled-button.js';
import '@material/web/icon/icon.js';
import '@material/web/progress/circular-progress.js';
import '@material/web/slider/slider.js';

// Native Haversine formula
function calculateDistanceMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8; // Radius of the Earth in miles
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c;
}

interface DisplayMission {
  raw: HydratedMission;
  distanceMiles: number;
}

@customElement('page-explorer')
export class PageExplorer extends LitElement {
  @state() private activeMissions: DisplayMission[] = [];
  @state() private isSyncing = false;
  @state() private searchRadiusMiles = 5;
  @state() private networkStatus = 'Offline (Cached)';
  
  @state() private userLat = 45.5231; // Default Portland approx
  @state() private userLng = -122.6765;

  private syncService = new AlgorandSyncService();

  static styles = css`
    :host {
      display: block;
      padding: 16px;
      font-family: var(--md-sys-typescale-font-family-system, system-ui);
    }
    .header-controls {
      background: var(--md-sys-color-surface-container);
      padding: 16px;
      border-radius: 16px;
      margin-bottom: 24px;
    }
    .radius-slider {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-top: 24px;
      padding: 8px 0;
    }
    .title-row {
      display: flex; 
      justify-content: space-between; 
      align-items: center;
      flex-wrap: wrap; 
      gap: 16px;
    }
    md-filled-button {
      --md-sys-typescale-label-large-size: 1.1rem;
      min-height: 56px; 
    }
    .network-badge {
      font-size: 0.75rem;
      font-weight: bold;
      color: var(--md-sys-color-on-surface-variant);
      margin-top: 8px;
    }
    .list-wrapper {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .meta-row {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 12px;
    }
  `;

  async firstUpdated() {
    // Fire geo lookup non-blocking so UI renders immediately
    this.tryAutoGeolocation();
    // Start background sync
    await this.refreshData();
  }

  private async refreshData() {
    this.isSyncing = true;

    // 1. Fetch Location
    try {
      const pos = await this.getUserLocation();
      this.userLat = pos.coords.latitude;
      this.userLng = pos.coords.longitude;
    } catch {
      console.warn('GPS denied or unavailable. Fallback layout engaged.');
    }

    // 2. Trigger Blockchain Sync
    try {
      this.networkStatus = 'Syncing Blockchain...';
      const hydrated = await this.syncService.syncActiveMissions();
      await MissionStore.putAll(hydrated);
      this.networkStatus = 'Live connected (AlgoNode)';
    } catch (err) {
      console.error('Network sync failed, reverting to local IndexedDB', err);
      this.networkStatus = 'Offline mode (Cached data)';
    }

    // 3. Render DB State
    await this.calculateDisplayState();
    this.isSyncing = false;
  }

  private async calculateDisplayState() {
    const storedMissions = await MissionStore.getAllActive();

    const mapped = storedMissions.map(m => {
      let d = 0;
      const geo = m.ipfsMetadata?.location?.geo;
      const isRemote = m.ipfsMetadata?.location?.isRemote || false;

      // Handle the Open311 schema change from latitude/longitude to lat/long
      const lat = geo?.lat ?? geo?.latitude; 
      const long = geo?.long ?? geo?.longitude;

      if (!isRemote && typeof lat === 'number' && typeof long === 'number') {
        d = calculateDistanceMiles(this.userLat, this.userLng, lat, long);
      }
      
      return { raw: m, distanceMiles: d };
    });

    // Filter by radius & sort
    this.activeMissions = mapped
      .filter(m => m.raw.ipfsMetadata?.location?.isRemote || m.distanceMiles <= this.searchRadiusMiles)
      .sort((a, b) => a.distanceMiles - b.distanceMiles);
  }

  private async tryAutoGeolocation() {
    try {
      const pos = await this.getUserLocation();
      this.userLat = pos.coords.latitude;
      this.userLng = pos.coords.longitude;
      // Re-sort local IndexedDB cache based on new location immediately
      await this.calculateDisplayState();
    } catch {
      console.warn('GPS denied or unavailable automatically. Using default location.');
    }
  }

  private getUserLocation(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      });
    });
  }

  private handleRadiusChange(e: Event) {
    const target = e.target as HTMLInputElement;
    this.searchRadiusMiles = Number(target.value);
    this.calculateDisplayState(); // Purely offline re-render
  }

  render() {
    return html`
      <div class="header-controls">
        <div class="title-row">
          <div>
            <h2 style="margin: 0;">Missions Near You</h2>
            <div class="network-badge">${this.networkStatus}</div>
          </div>
          <md-filled-button @click="${this.refreshData}" ?disabled="${this.isSyncing}">
            <md-icon slot="icon">${this.isSyncing ? 'sync' : 'my_location'}</md-icon>
            ${this.isSyncing ? 'Syncing Map...' : 'Refresh Location'}
          </md-filled-button>
        </div>

        <div class="radius-slider">
          <span style="min-width: 60px;"><strong>${this.searchRadiusMiles} mi</strong></span>
          <md-slider 
            min="1" max="50" step="1" labeled
            value="${this.searchRadiusMiles}" 
            @change="${this.handleRadiusChange}"
            style="flex-grow: 1;">
          </md-slider>
        </div>
      </div>

      <!-- Constrained DOM Map Rendering -->
      <crtr-map 
        .userLat="${this.userLat}" 
        .userLng="${this.userLng}" 
        .radiusMiles="${this.searchRadiusMiles}"
        .missions="${this.activeMissions.map(m => ({ 
           title: m.raw.ipfsMetadata?.name, 
           lat: m.raw.ipfsMetadata?.location?.geo?.lat ?? m.raw.ipfsMetadata?.location?.geo?.latitude, 
           lng: m.raw.ipfsMetadata?.location?.geo?.long ?? m.raw.ipfsMetadata?.location?.geo?.longitude 
        }))}">
      </crtr-map>

      ${this.isSyncing && this.activeMissions.length === 0 ? html`
        <div style="text-align: center; padding: 48px;">
          <md-circular-progress indeterminate></md-circular-progress>
        </div>
      ` : html`
        <div class="list-wrapper">
          <!-- Utilizing the @crtr/ui specific custom elements -->
          ${this.activeMissions.map(mission => {
            const name = mission.raw.ipfsMetadata?.name || mission.raw.id;
            const org = mission.raw.ipfsMetadata?.open311?.agency_responsible || 'Unknown Agency';
            const type = mission.raw.ipfsMetadata?.crtrType || 'remote-task';
            const isRemote = mission.raw.ipfsMetadata?.location?.isRemote;
            const desc = mission.raw.ipfsMetadata?.open311?.description || mission.raw.ipfsMetadata?.description;
            const addressString = mission.raw.ipfsMetadata?.location?.address_string;

            // Simple map of UI semantic badge colors
            const badgeVariant = type === 'emergency-surge' ? 'warning' 
                               : type === 'continuous-drop-in' ? 'success' 
                               : 'info';

            return html`
              <crtr-card>
                <h3 style="margin:0; font-family: var(--md-sys-typescale-font-family-system)">${name}</h3>
                
                ${desc ? html`<p style="font-size: 0.9rem; color: var(--md-sys-color-on-surface-variant); margin-top: 8px;">${desc}</p>` : ''}
                ${addressString ? html`<p style="font-size: 0.85rem; font-weight: 500; margin: 4px 0;"><md-icon style="font-size:16px;vertical-align:text-bottom;">place</md-icon> ${addressString}</p>` : ''}

                <div class="meta-row">
                  <crtr-badge variant="${badgeVariant}">
                    ${type.replace(/-/g, ' ').toUpperCase()}
                  </crtr-badge>
                  <span style="font-size: 0.8rem; color: var(--md-sys-color-on-surface-variant)">
                    Host: <strong>${org}</strong>
                  </span>
                </div>

                <div style="margin-top: 16px; font-weight: 600; color: var(--md-sys-color-secondary);">
                  ${isRemote ? 'Remote Work' : `${mission.distanceMiles.toFixed(1)} miles away`}
                </div>
              </crtr-card>
            `;
          })}

          ${this.activeMissions.length === 0 ? html`
            <div style="text-align: center; color: var(--md-sys-color-outline); padding: 32px;">
              No missions found within constraints securely synced.
            </div>
          ` : ''}
        </div>
      `}
    `;
  }
}
