import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import '@material/web/list/list.js';
import '@material/web/list/list-item.js';
import '@material/web/textfield/outlined-text-field.js';
import '@material/web/select/outlined-select.js';
import '@material/web/select/select-option.js';
import '@material/web/button/filled-button.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/icon/icon.js';
import '@material/web/divider/divider.js';

import './crtr-badge.js';

export type OrganizationMember = {
  address: string;
  role: 'owner' | 'member';
};

@customElement('crtr-org-manager')
export class CrtrOrgManager extends LitElement {
  @property({ type: String }) orgId = '';
  @property({ type: Array }) members: OrganizationMember[] = [];

  // Local form state
  @state() private inputAddress = '';
  @state() private inputRoleLevel: 'owner' | 'member' = 'member';

  static styles = css`
    :host {
      display: block;
      contain: content;
      font-family: var(--md-sys-typescale-body-medium-font-family-name);
    }
    .manager-surface {
      background: var(--md-sys-color-surface-container-low);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .roster-section h2, .add-section h2 {
      margin: 0 0 16px 0;
      color: var(--md-sys-color-on-surface);
      font-size: var(--md-sys-typescale-title-medium-size);
    }
    md-list {
      background: transparent;
      border-radius: 8px;
      border: 1px solid var(--md-sys-color-outline-variant);
    }
    .add-delegate-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    @media (min-width: 600px) {
      .add-delegate-form {
        flex-direction: row;
        align-items: flex-start;
      }
      .flex-grow {
        flex-grow: 1;
      }
    }
  `;

  private handleAddressInput(e: Event) {
    const input = e.target as HTMLInputElement;
    this.inputAddress = input.value;
  }

  private handleRoleSelect(e: Event) {
    const select = e.target as HTMLSelectElement;
    this.inputRoleLevel = select.value as 'owner' | 'member';
  }

  private dispatchAddDelegate() {
    if (!this.inputAddress || this.inputAddress.length < 58) return; // Basic Algorand address sanity check

    // Invert to correct uint8 representation as agreed. 0 = Owner, 1 = Member.
    const roleInt = this.inputRoleLevel === 'owner' ? 0 : 1;

    this.dispatchEvent(new CustomEvent('crtr-org-add-delegate', {
      detail: {
        orgId: this.orgId,
        newMemberAddress: this.inputAddress.trim(),
        roleLevel: roleInt
      },
      bubbles: true,
      composed: true
    }));

    // Reset local state ideally after async success, but dumb component drops it immediately.
    this.inputAddress = '';
  }

  private dispatchRemoveDelegate(memberAddress: string) {
    this.dispatchEvent(new CustomEvent('crtr-org-remove-delegate', {
      detail: {
        orgId: this.orgId,
        memberAddress
      },
      bubbles: true,
      composed: true
    }));
  }

  render() {
    return html`
      <div class="manager-surface">
        <div class="roster-section">
          <h2>Identity Roster: ${this.orgId}</h2>
          
          ${this.members.length === 0 ? html`<p style="color: var(--md-sys-color-on-surface-variant)">No active delegates found.</p>` : html`
            <md-list>
              ${this.members.map((member, index) => html`
                <md-list-item>
                  <crtr-badge
                    slot="start"
                    label=${member.role === 'owner' ? 'Owner' : 'Member'}
                    variant=${member.role === 'owner' ? 'primary' : 'secondary'}
                  ></crtr-badge>
                  <div slot="headline" style="font-family: monospace; font-size: 0.85em; overflow: hidden; text-overflow: ellipsis;">
                    ${member.address}
                  </div>
                  <!-- Cannot remove oneself natively without a fail-safe, but UI allows it -->
                  <md-icon-button slot="end" aria-label="Remove Delegate" @click=${() => this.dispatchRemoveDelegate(member.address)}>
                    <md-icon>delete</md-icon>
                  </md-icon-button>
                </md-list-item>
                ${index < this.members.length - 1 ? html`<md-divider></md-divider>` : ''}
              `)}
            </md-list>
          `}
        </div>

        <div class="add-section">
          <h2>Grant Delegation</h2>
          <div class="add-delegate-form">
            <md-outlined-text-field
              class="flex-grow"
              label="Algorand Public Key"
              .value=${this.inputAddress}
              @input=${this.handleAddressInput}
              minlength="58"
              maxlength="58"
            ></md-outlined-text-field>
            
            <md-outlined-select label="Role" @change=${this.handleRoleSelect}>
              <md-select-option value="member" ?selected=${this.inputRoleLevel === 'member'}>
                <div slot="headline">Member</div>
              </md-select-option>
              <md-select-option value="owner" ?selected=${this.inputRoleLevel === 'owner'}>
                <div slot="headline">Owner (Admin)</div>
              </md-select-option>
            </md-outlined-select>
            
            <md-filled-button 
              @click=${this.dispatchAddDelegate}
              ?disabled=${this.inputAddress.length !== 58}
            >
              Add Delegate
            </md-filled-button>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'crtr-org-manager': CrtrOrgManager;
  }
}
