import { LitElement, html, css } from 'lit';
import { customElement, state, property } from 'lit/decorators.js';
import { themeStyles } from '@crtr/ui';
import '@crtr/ui'; // Register base components like crtr-layout
import '@material/web/iconbutton/icon-button.js';
import '@material/web/icon/icon.js';

// Base CSS
import './styles/theme.css';

// Persistent Footer
import './sections/section-footer.js';

// Route Pages
import './pages/page-home.js';
import './pages/page-the-crisis.js';
import './pages/page-employers.js';
import './pages/page-government.js';

@customElement('crtr-website')
export class CrtrWebsite extends LitElement {
  static styles = [
    themeStyles,
    css`
      :host {
        display: block;
        min-height: 100vh;
        width: 100%;
      }

      nav {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 24px 0;
      }

      .logo {
        font-family: var(--md-sys-typescale-title-large-font);
        font-size: var(--md-sys-typescale-title-large-size);
        font-weight: 700;
        color: var(--md-sys-color-primary);
        text-decoration: none;
        letter-spacing: 1.5px;
      }

      .nav-links {
        display: flex;
        gap: 32px;
        align-items: center;
      }

      .nav-links a {
        text-decoration: none;
        color: var(--md-sys-color-on-surface);
        font-family: var(--md-sys-typescale-label-large-font);
        font-size: var(--md-sys-typescale-label-large-size);
        font-weight: 600;
        transition: color 0.2s ease;
      }

      .nav-links a:hover, .nav-links a.active {
        color: var(--md-sys-color-primary);
      }
      
      main {
        display: flex;
        flex-direction: column;
        width: 100%;
        animation: fadeIn 0.4s ease-out;
      }

      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }

        .theme-toggle {
          margin-left: 16px;
          --md-icon-button-icon-color: var(--md-sys-color-on-surface);
        }

        .nav-actions {
          display: flex;
          align-items: center;
        }

      @media (max-width: 768px) {
        nav {
          flex-direction: column;
          gap: 16px;
        }
        .nav-links {
          flex-wrap: wrap;
          justify-content: center;
          gap: 16px;
        }
        .theme-toggle {
          margin-left: 0;
          margin-top: 8px;
        }
      }
    `
  ];

  @state()
  private _currentRoute: string = '';

  @property({ type: String, reflect: true }) 
  theme: 'light' | 'dark' | 'system' = 'system';

  override connectedCallback() {
    super.connectedCallback();
    const storedTheme = localStorage.getItem('crtr-preferred-theme') as 'light' | 'dark' | 'system';
    if (storedTheme) {
      this.theme = storedTheme;
      document.documentElement.setAttribute('data-theme', storedTheme);
    }
    window.addEventListener('hashchange', this._onHashChange);
    this._onHashChange();
  }

  override disconnectedCallback() {
    window.removeEventListener('hashchange', this._onHashChange);
    super.disconnectedCallback();
  }

  private _onHashChange = () => {
    let hash = window.location.hash.slice(1);
    if (!hash || hash === '/' || hash === '') {
      hash = 'home';
    }
    
    // Normalize trailing slashes like '#/employers/'
    if (hash.endsWith('/')) {
      hash = hash.slice(0, -1);
    }
    if (hash.startsWith('/')) {
        hash = hash.slice(1);
    }

    this._currentRoute = hash;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  private _renderPage() {
    switch (this._currentRoute) {
      case 'home':
        return html`<page-home></page-home>`;
      case 'crisis':
        return html`<page-the-crisis></page-the-crisis>`;
      case 'employers':
        return html`<page-employers></page-employers>`;
      case 'government':
        return html`<page-government></page-government>`;
      default:
        return html`
          <div style="padding: 120px 0; text-align: center;">
            <h1 style="color: var(--md-sys-color-primary)">Document Not Found</h1>
            <p style="margin-bottom: 32px">The requested policy document does not exist.</p>
            <md-filled-button href="#/">Return to Protocol Overview</md-filled-button>
          </div>
        `;
    }
  }

  private _cycleTheme() {
    const sequence: ('system' | 'dark' | 'light')[] = ['system', 'dark', 'light'];
    const nextIndex = (sequence.indexOf(this.theme) + 1) % sequence.length;
    this.theme = sequence[nextIndex];
    document.documentElement.setAttribute('data-theme', this.theme);
    localStorage.setItem('crtr-preferred-theme', this.theme);
  }

  private _getThemeIcon() {
    switch (this.theme) {
      case 'dark': return 'dark_mode';
      case 'light': return 'light_mode';
      default: return 'brightness_auto';
    }
  }

  render() {
    return html`
      <crtr-layout>
        <nav slot="header">
          <a href="#/" class="logo">CRTR PROTOCOL</a>
          <div class="nav-actions">
            <div class="nav-links">
              <a href="#/crisis" class="${this._currentRoute === 'crisis' ? 'active' : ''}">The Crisis</a>
              <a href="#/employers" class="${this._currentRoute === 'employers' ? 'active' : ''}">For Employers</a>
              <a href="#/government" class="${this._currentRoute === 'government' ? 'active' : ''}">Policy & Audit</a>
            </div>
            <md-icon-button class="theme-toggle" @click=${this._cycleTheme} title="Toggle Theme (Current: ${this.theme})">
              <md-icon>${this._getThemeIcon()}</md-icon>
            </md-icon-button>
          </div>
        </nav>
        
        <main>
          ${this._renderPage()}
        </main>
        
        <section-footer slot="footer"></section-footer>
      </crtr-layout>
    `;
  }
}
