/**
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * `<crtr-card>` — Mission Card Component
 *
 * An M3-styled elevated card for displaying mission information.
 * Provides slots for headline, supporting-text, media, and actions.
 * Implements hover elevation transition per M3 interaction states.
 *
 * @example
 * ```html
 * <crtr-card>
 *   <span slot="headline">Trail Cleanup — Silver Falls</span>
 *   <span slot="supporting-text">4 hours · 3 volunteers needed</span>
 *   <img slot="media" src="trail.jpg" alt="Silver Falls trail" />
 *   <div slot="actions">
 *     <md-filled-button>Claim Mission</md-filled-button>
 *   </div>
 * </crtr-card>
 * ```
 *
 * @module
 */
import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';


/**
 * Mission card component with M3 elevated card styling.
 *
 * @slot headline - Primary title text for the mission.
 * @slot supporting-text - Secondary descriptive text.
 * @slot media - Optional image or visual content (rendered above text).
 * @slot actions - Action buttons or links (rendered at the bottom).
 *
 * @csspart card - The outer card container for external styling hooks.
 * @csspart media - The media container.
 * @csspart content - The text content area.
 * @csspart actions - The actions area.
 */
@customElement('crtr-card')
export class CrtrCard extends LitElement {
  static override styles = [
    
    css`
      :host {
        display: block;
      }

      .card {
        background-color: var(--md-sys-color-surface-container-low);
        border-radius: var(--md-sys-shape-corner-medium);
        box-shadow: var(--md-sys-elevation-1);
        overflow: hidden;

        /* M3 hover elevation transition */
        transition: box-shadow var(--md-sys-motion-duration-medium1)
                      var(--md-sys-motion-easing-standard),
                    transform var(--md-sys-motion-duration-medium1)
                      var(--md-sys-motion-easing-standard);
      }

      .card:hover {
        box-shadow: var(--md-sys-elevation-2);
        /* Subtle lift for tactile feedback */
        transform: translateY(-1px);
      }

      .card:active {
        box-shadow: var(--md-sys-elevation-1);
        transform: translateY(0);
      }

      /* ---- Media slot ---- */
      .media {
        overflow: hidden;
        line-height: 0; /* Remove inline spacing from images */
      }

      .media ::slotted(img),
      .media ::slotted(video) {
        width: 100%;
        height: auto;
        object-fit: cover;
      }

      /* ---- Content area ---- */
      .content {
        padding: 1rem;
      }

      .headline ::slotted(*) {
        /* M3 title-medium typography */
        font-family: var(--md-sys-typescale-title-medium-font);
        font-size: var(--md-sys-typescale-title-medium-size);
        font-weight: var(--md-sys-typescale-title-medium-weight);
        line-height: var(--md-sys-typescale-title-medium-line-height);
        letter-spacing: var(--md-sys-typescale-title-medium-tracking);
        color: var(--md-sys-color-on-surface);
        margin: 0;
      }

      .supporting-text {
        margin-block-start: 0.5rem;
      }

      .supporting-text ::slotted(*) {
        /* M3 body-medium typography */
        font-family: var(--md-sys-typescale-body-medium-font);
        font-size: var(--md-sys-typescale-body-medium-size);
        font-weight: var(--md-sys-typescale-body-medium-weight);
        line-height: var(--md-sys-typescale-body-medium-line-height);
        letter-spacing: var(--md-sys-typescale-body-medium-tracking);
        color: var(--md-sys-color-on-surface-variant);
        margin: 0;
      }

      /* ---- Actions area ---- */
      .actions {
        padding: 0.5rem 1rem 1rem;
        display: flex;
        gap: 0.5rem;
        align-items: center;
        justify-content: flex-end;
      }

      /*
       * Hide the actions container entirely when no content is slotted.
       * Uses the :has() selector which has broad modern browser support.
       */
      .actions:not(:has(::slotted(*))) {
        display: none;
      }
    `,
  ];

  protected override render() {
    return html`
      <article class="card" part="card">
        <div class="media" part="media">
          <slot name="media"></slot>
        </div>
        <div class="content" part="content">
          <div class="headline">
            <slot name="headline"></slot>
          </div>
          <div class="supporting-text">
            <slot name="supporting-text"></slot>
          </div>
        </div>
        <div class="actions" part="actions">
          <slot name="actions"></slot>
        </div>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'crtr-card': CrtrCard;
  }
}
