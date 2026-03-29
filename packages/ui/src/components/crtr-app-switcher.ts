import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import '@material/web/iconbutton/icon-button.js';
import '@material/web/icon/icon.js';
import '@material/web/menu/menu.js';
import '@material/web/menu/menu-item.js';

// Declared locally to avoid cross-package strict SDK dependencies inside the UI
export type RoleAffiliation = {
  orgId: string;
  type: 'programAdmin' | 'agency' | 'employer';
  role: 'member' | 'owner';
};

export type UserRoles = {
  isCitizen: boolean;
  affiliations: RoleAffiliation[];
};

@customElement('crtr-app-switcher')
export class CrtrAppSwitcher extends LitElement {
  @property({ type: Object }) roles: UserRoles | null = null;
  @state() private menuOpen = false;

  static styles = css`
    :host {
      display: inline-block;
      position: relative;
    }
    .anchor-wrapper {
      position: relative;
      display: flex;
    }
    md-menu {
      min-width: 250px;
    }
    md-icon {
      font-size: 24px;
    }
    md-icon-button {
      --md-icon-button-icon-color: var(--md-sys-color-on-primary, #ffffff);
      --md-icon-button-hover-icon-color: var(--md-sys-color-on-primary, #ffffff);
      --md-icon-button-pressed-icon-color: var(--md-sys-color-on-primary, #ffffff);
      --md-icon-button-focus-icon-color: var(--md-sys-color-on-primary, #ffffff);
    }
  `;

  private toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  private handleNavigate(screen: string, orgId?: string) {
    this.menuOpen = false;
    this.dispatchEvent(new CustomEvent('crtr-app-navigate', {
      detail: { screen, orgId },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    // Hidden if not authenticated
    if (!this.roles) {
      return html``;
    }

    // Filter available views dynamically based on Role Based Access Control
    const programAdminViews = this.roles.affiliations.filter(a => a.type === 'programAdmin' && a.role === 'owner');
    const agencyCommandViews = this.roles.affiliations.filter(a => a.type === 'agency' && a.role === 'owner');
    const agencyScannerViews = this.roles.affiliations.filter(a => a.type === 'agency'); // Members and Owners can scan
    const employerViews = this.roles.affiliations.filter(a => a.type === 'employer' && a.role === 'owner');

    return html`
      <div class="anchor-wrapper">
        <md-icon-button id="app-anchor" @click=${this.toggleMenu} aria-label="Open App Switcher">
          <md-icon>apps</md-icon>
        </md-icon-button>

        <md-menu
          .open=${this.menuOpen}
          anchor="app-anchor"
          @closed=${() => { this.menuOpen = false; }}
        >
          <!-- Always available basic dashboard -->
          <md-menu-item @click=${() => this.handleNavigate('citizen-dashboard')}>
            <div slot="headline">Citizen Dashboard</div>
            <md-icon slot="start">account_circle</md-icon>
          </md-menu-item>

          ${agencyScannerViews.map(affil => html`
            <md-menu-item @click=${() => this.handleNavigate('ranger-scanner', affil.orgId)}>
              <div slot="headline">Ranger Scanner</div>
              <div slot="supporting-text">${affil.orgId}</div>
              <md-icon slot="start">qr_code_scanner</md-icon>
            </md-menu-item>
          `)}

          ${agencyCommandViews.map(affil => html`
            <md-menu-item @click=${() => this.handleNavigate('agency-command', affil.orgId)}>
              <div slot="headline">Agency Command</div>
              <div slot="supporting-text">${affil.orgId} Administrator</div>
              <md-icon slot="start">shield</md-icon>
            </md-menu-item>
          `)}

          ${employerViews.map(affil => html`
            <md-menu-item @click=${() => this.handleNavigate('employer-portal', affil.orgId)}>
              <div slot="headline">Employer Portal</div>
              <div slot="supporting-text">${affil.orgId} HR Administrator</div>
              <md-icon slot="start">business</md-icon>
            </md-menu-item>
          `)}

          ${programAdminViews.map(affil => html`
            <md-menu-item @click=${() => this.handleNavigate('state-console', affil.orgId)}>
              <div slot="headline">Program Administrator</div>
              <div slot="supporting-text">Zone: ${affil.orgId}</div>
              <md-icon slot="start">settings</md-icon>
            </md-menu-item>
          `)}
        </md-menu>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'crtr-app-switcher': CrtrAppSwitcher;
  }
}
