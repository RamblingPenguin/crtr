import { LitElement, html, css, ReactiveController, ReactiveControllerHost } from 'lit';
import { customElement, state } from 'lit/decorators.js';

// Global M3 Theme Styles
import { themeStyles } from '@crtr/ui';

import { 
  authenticateVolunteer, 
  createVolunteerWallet, 
  RoleService, 
  UserRoles,
  ReceiptQueue,
  draftSponsorClaim,
  CrtrRegistryClient
} from '@crtr/sdk';
import algosdk from 'algosdk';

export class AuthController implements ReactiveController {
  private host: ReactiveControllerHost;
  public account: algosdk.Account | null = null;
  public roles: UserRoles | null = null;
  public algod = new algosdk.Algodv2('a'.repeat(64), 'http://localhost', 4001);

  constructor(host: ReactiveControllerHost) {
    this.host = host;
    host.addController(this);
  }

  hostConnected() {
    // Note: Initialization check deferred. We rely on proactive user interaction for WebAuthn PRF.
  }

  async loginFormSubmit() {
    try {
      this.account = await authenticateVolunteer();
      this.roles = await new RoleService(1001).resolveRoles(this.account.addr.toString(), this.algod);
      this.host.requestUpdate();
    } catch (e) {
      console.error("Passkey authentication failed", e);
      alert("Failed to authenticate passkey.");
    }
  }

  async registerFormSubmit() {
    try {
      this.account = await createVolunteerWallet("Citizen");
      this.roles = await new RoleService(1001).resolveRoles(this.account.addr.toString(), this.algod);
      this.host.requestUpdate();
    } catch (e) {
      console.error("Passkey creation failed", e);
      alert("Failed to create passkey.");
    }
  }

  logout() {
    this.account = null;
    this.roles = null;
    this.host.requestUpdate();
  }
}

// M3 Components
import '@material/web/icon/icon.js';
import '@material/web/labs/navigationbar/navigation-bar.js';
import '@material/web/labs/navigationtab/navigation-tab.js';

// App Pages (Eagerly loaded for simple SPA)
import './pages/page-explorer.ts';
import './pages/page-profile.ts';
import './pages/page-employer.ts';
import './pages/page-admin.ts';
import './pages/page-about.ts';
import './pages/page-ranger.ts';
import './pages/page-agency.ts';

type Route = '/' | '/profile' | '/employer' | '/admin' | '/ranger' | '/about' | '/agency';

@customElement('crtr-app')
export class CrtrApp extends LitElement {
  
  @state() private currentRoute: Route = '/';
  @state() private themeMode: 'system' | 'light' | 'dark' = 'system';
  private authController = new AuthController(this);

  static styles = [
    themeStyles,
    css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: var(--md-sys-color-surface);
      color: var(--md-sys-color-on-surface);
      font-family: var(--md-sys-typescale-font-family-system, 'Public Sans', system-ui, -apple-system, sans-serif);
      -webkit-font-smoothing: antialiased;
    }
    
    .app-bar {
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
      background-color: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
      font-weight: 700;
      font-size: 1.25rem;
      letter-spacing: 0.05em;
    }
    
    .app-bar md-icon-button {
      --md-icon-button-icon-color: var(--md-sys-color-on-primary, #ffffff);
      --md-icon-button-hover-icon-color: var(--md-sys-color-on-primary, #ffffff);
      --md-icon-button-pressed-icon-color: var(--md-sys-color-on-primary, #ffffff);
      --md-icon-button-focus-icon-color: var(--md-sys-color-on-primary, #ffffff);
    }
    
    .layout-container {
      display: flex;
      flex-grow: 1;
      overflow: hidden;
      flex-direction: column;
    }

    .main-content {
      flex-grow: 1;
      overflow-y: auto;
      padding-bottom: 80px; /* Space for mobile nav bar */
    }

    .nav-bottom {
      display: flex; /* visible on mobile by default */
      position: fixed;
      bottom: 0;
      width: 100%;
      z-index: 10;
      background: var(--md-sys-color-surface-container);
    }

    .nav-rail {
      display: none; /* hidden on mobile */
      width: 80px;
      flex-direction: column;
      align-items: center;
      background: var(--md-sys-color-surface-container);
      padding-top: 16px;
      gap: 16px;
      flex-shrink: 0;
    }

    .nav-rail-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 12px 8px;
      gap: 4px;
      border-radius: 16px;
      cursor: pointer;
      color: var(--md-sys-color-on-surface-variant);
      width: 64px;
      text-align: center;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .nav-rail-item:hover {
      background: var(--md-sys-color-surface-container-high);
    }
    .nav-rail-item[active] {
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }

    /* Desktop Media Query */
    @media (min-width: 768px) {
      .layout-container {
        flex-direction: row; /* Rail on left, content on right */
      }
      .nav-bottom {
        display: none; /* Hide bottom nav */
      }
      .nav-rail {
        display: flex; /* Show side rail */
      }
      .main-content {
        padding-bottom: 0;
      }
    }
  `];

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('hashchange', this.handleHashChange);
    this.handleHashChange(); // initial page load route resolution

    // Map the offline sync listener for the ReceiptQueue
    window.addEventListener('online', this.attemptOfflineSync);
    // Boot up one check dynamically
    if (navigator.onLine) {
      setTimeout(() => this.attemptOfflineSync(), 2000);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('hashchange', this.handleHashChange);
    window.removeEventListener('online', this.attemptOfflineSync);
  }
  
  private attemptOfflineSync = async () => {
    if (!navigator.onLine || !this.authController.account) return;
    try {
      const count = await ReceiptQueue.getCount();
      if (count > 0) {
        console.log(`[Offline Sync] Discovered ${count} pending labor receipts! Pushing to Algorand...`);
        const receipts = await ReceiptQueue.dequeueAll();
        
        // Setup Client
        const signer = async (txns: algosdk.Transaction[], indexesToSign: number[]) => {
          return indexesToSign.map(idx => txns[idx].signTxn(this.authController.account!.sk));
        };
        const client = new CrtrRegistryClient({
          resolveBy: 'id',
          id: 1001, // LocalNet specific fallback
          sender: { addr: this.authController.account.addr, signer }
        } as any);

        // Process all via the composer
        for (const r of receipts) {
             const composer = draftSponsorClaim(
               client,
               r.payload.missionId,
               r.payload.hoursLogged,
               r.payload.timestamp,
               this.authController.account.addr.toString(), // Assuming the uploader is the Ranger Session Key
               r.agencySignature,
               r.corporateEscrowAddress || this.authController.account.addr.toString() // Generic claim bypass for prototype
             );
             
             // Fire and forget
             composer.send().then(res => {
                console.log(`[Offline Sync] Success M-${r.payload.missionId} -> TxID: ${res.txIds[0]}`);
             }).catch(err => console.error(`[Offline Sync] Failed M-${r.payload.missionId}`, err));
        }
      }
    } catch(err) {
      console.error('[Offline Sync] Queue execution encountered error:', err);
    }
  };

  private handleHashChange = () => {
    const hash = window.location.hash.replace('#', '') || '/';
    // Basic validation
    if (['/', '/profile', '/employer', '/admin', '/ranger', '/about', '/agency'].includes(hash)) {
      this.currentRoute = hash as Route;
    } else {
      window.location.hash = '/';
      this.currentRoute = '/';
    }
  };

  private navigate(route: Route) {
    window.location.hash = route;
  }

  private toggleTheme() {
    if (this.themeMode === 'system') this.themeMode = 'dark';
    else if (this.themeMode === 'dark') this.themeMode = 'light';
    else this.themeMode = 'system';

    if (this.themeMode === 'system') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', this.themeMode);
    }
  }

  private handleAppNavigate = (e: CustomEvent<{ screen: string, orgId?: string }>) => {
    const { screen } = e.detail;
    switch(screen) {
      case 'employer-portal': this.navigate('/employer'); break;
      case 'state-console': this.navigate('/admin'); break;
      case 'agency-command': this.navigate('/agency'); break;
      case 'admin-console': this.navigate('/admin'); break;
      case 'ranger-scanner': this.navigate('/ranger'); break; 
      case 'citizen-dashboard': this.navigate('/'); break;
      default: this.navigate('/');
    }
  }

  private renderRoute() {
    if (!this.authController.account) {
      return html`
        <div style="padding: 24px; max-width: 400px; margin: 40px auto; display: flex; flex-direction: column; gap: 16px; text-align: center;">
          <h2 style="color: var(--md-sys-color-primary);">Wallet Access</h2>
          <p style="color: var(--md-sys-color-on-surface-variant);">To view live civic data and manage your volunteer dashboard, please authenticate your hardware biometric enclave.</p>
          <md-filled-button @click=${() => this.authController.loginFormSubmit()}>
            <md-icon slot="icon">fingerprint</md-icon>
            Passkey Login
          </md-filled-button>
          <md-filled-button @click=${() => this.authController.registerFormSubmit()}>
            Passkey Registration
          </md-filled-button>
        </div>
      `;
    }

    switch(this.currentRoute) {
      case '/': return html`<page-explorer></page-explorer>`;
      case '/profile': return html`<page-profile .account=${this.authController.account}></page-profile>`;
      case '/employer': return html`<page-employer></page-employer>`;
      case '/admin': return html`<page-admin></page-admin>`;
      case '/agency': return html`<page-agency .account=${this.authController.account} .roles=${this.authController.roles}></page-agency>`;
      case '/ranger': return html`<page-ranger .account=${this.authController.account}></page-ranger>`;
      case '/about': return html`<page-about></page-about>`;
      default: return html`<page-explorer></page-explorer>`;
    }
  }

  private getActiveIndex(): number {
    switch(this.currentRoute) {
      case '/': return 0;
      case '/profile': return 1;
      case '/about': return 2;
      default: return 0; // Default to Explore
    }
  }

  private handleTabSwitch(e: any) {
    const activeIndex = e.target.activeIndex;
    const map: Route[] = ['/', '/profile', '/about'];
    const selectedRoute = map[activeIndex] || '/';
    if (this.currentRoute !== selectedRoute) {
      this.navigate(selectedRoute);
    }
  }

  render() {
    return html`
      <!-- App Header -->
      <header class="app-bar">
        <div style="display: flex; align-items: center; gap: 8px;">
          ${this.authController.account ? html`
            <crtr-app-switcher 
              .roles=${this.authController.roles} 
              @crtr-app-navigate=${this.handleAppNavigate}>
            </crtr-app-switcher>
          ` : ''}
          CRTR Registry
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <md-icon-button @click="${this.toggleTheme}" aria-label="Toggle Dark Mode">
            <md-icon>${this.themeMode === 'system' ? 'brightness_auto' : this.themeMode === 'dark' ? 'dark_mode' : 'light_mode'}</md-icon>
          </md-icon-button>
          ${this.authController.account ? html`
            <md-filled-button @click="${() => this.authController.logout()}" style="--md-sys-typescale-label-large-size: 0.85rem; height: 36px;">
              <md-icon slot="icon">logout</md-icon>
              Sign Out
            </md-filled-button>
          ` : ''}
        </div>
      </header>

      <div class="layout-container">
        
        <!-- Desktop Nav Rail -->
        ${this.authController.account ? html`
        <nav class="nav-rail">
          <div class="nav-rail-item" ?active="${this.currentRoute === '/'}" @click="${() => this.navigate('/')}">
            <md-icon>explore</md-icon>
            <span>Explore</span>
          </div>
          <div class="nav-rail-item" ?active="${this.currentRoute === '/profile'}" @click="${() => this.navigate('/profile')}">
            <md-icon>account_circle</md-icon>
            <span>Profile</span>
          </div>
          <div class="nav-rail-item" ?active="${this.currentRoute === '/about'}" @click="${() => this.navigate('/about')}">
            <md-icon>info</md-icon>
            <span>About</span>
          </div>
        </nav>
        ` : ''}

        <!-- Main Content Viewport -->
        <main class="main-content">
          ${this.renderRoute()}
        </main>
      </div>

      <!-- Mobile Nav Bottom -->
      ${this.authController.account ? html`
      <md-navigation-bar class="nav-bottom" aria-label="Main Navigation" @change="${this.handleTabSwitch}" activeIndex=${this.getActiveIndex()}>
        <md-navigation-tab label="Explore">
          <md-icon slot="active-icon">explore</md-icon>
          <md-icon slot="inactive-icon">explore</md-icon>
        </md-navigation-tab>
        <md-navigation-tab label="Profile">
          <md-icon slot="active-icon">account_circle</md-icon>
          <md-icon slot="inactive-icon">account_circle</md-icon>
        </md-navigation-tab>
        <md-navigation-tab label="About">
          <md-icon slot="active-icon">info</md-icon>
          <md-icon slot="inactive-icon">info</md-icon>
        </md-navigation-tab>
      </md-navigation-bar>
      ` : ''}
    `;
  }
}
