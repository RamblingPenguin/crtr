/**
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * `<crtr-badge>` — Sponsorship Status Badge
 *
 * A compact, pill-shaped badge that communicates the funding source
 * or civic status of a mission sponsorship. Each variant maps to a
 * specific M3 color role for instant visual differentiation.
 *
 * Variant → M3 Color Mapping:
 *   state-tax-credit  → Primary (Crater Blue) — government-backed
 *   corporate-match   → Secondary (Larch Green) — corporate ESG
 *   civic-reputation   → Tertiary (Infra. Orange) — community earned
 *   local-bounty      → Surface Variant — local org posted
 *
 * @example
 * ```html
 * <crtr-badge variant="state-tax-credit"></crtr-badge>
 * <crtr-badge variant="corporate-match" label="Nike Match"></crtr-badge>
 * ```
 *
 * @module
 */
import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';


/**
 * The set of supported badge variants. Each variant encodes a
 * sponsorship funding mechanism and maps to a distinct color role.
 */
export type BadgeVariant =
  | 'state-tax-credit'
  | 'corporate-match'
  | 'civic-reputation'
  | 'local-bounty';

/**
 * Default display labels for each badge variant.
 *
 * These labels use policy-safe language (see ADR-0011):
 * no crypto jargon, no partisan framing.
 */
const DEFAULT_LABELS: Record<BadgeVariant, string> = {
  'state-tax-credit': 'Tax Credit',
  'corporate-match': 'Corporate Match',
  'civic-reputation': 'Civic Rep',
  'local-bounty': 'Local Bounty',
} as const;

/**
 * Sponsorship status badge component.
 *
 * Renders a small, pill-shaped label indicating the funding source
 * or civic status type for a mission.
 *
 * @fires - No events. This is a purely presentational component.
 *
 * @slot - Default slot is unused; the badge renders its own label text.
 *
 * @csspart badge - The badge container element for external styling hooks.
 */
@customElement('crtr-badge')
export class CrtrBadge extends LitElement {
  /**
   * The semantic variant controlling color and default label.
   *
   * Must be one of: `state-tax-credit`, `corporate-match`,
   * `civic-reputation`, `local-bounty`.
   */
  @property({ type: String, reflect: true })
  variant: BadgeVariant = 'local-bounty';

  /**
   * Optional override text for the badge label.
   *
   * When provided, replaces the default label derived from the variant.
   * Useful for branded sponsorships (e.g., "Nike Match Program").
   */
  @property({ type: String })
  label?: string;

  static override styles = [
    
    css`
      :host {
        display: inline-flex;
        /* Prevent the badge from line-breaking internally */
        white-space: nowrap;
      }

      .badge {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;

        /* M3 label-medium typography */
        font-family: var(--md-sys-typescale-label-medium-font);
        font-size: var(--md-sys-typescale-label-medium-size);
        font-weight: var(--md-sys-typescale-label-medium-weight);
        line-height: var(--md-sys-typescale-label-medium-line-height);
        letter-spacing: var(--md-sys-typescale-label-medium-tracking);

        /* Pill shape using M3 shape token */
        padding: 0.25rem 0.75rem;
        border-radius: var(--md-sys-shape-corner-full);

        /* Default: surface-variant (local-bounty) */
        background-color: var(--md-sys-color-surface-variant);
        color: var(--md-sys-color-on-surface-variant);

        /* Subtle transition for theme changes */
        transition: background-color var(--md-sys-motion-duration-short4)
                      var(--md-sys-motion-easing-standard),
                    color var(--md-sys-motion-duration-short4)
                      var(--md-sys-motion-easing-standard);
      }

      /* ---- Variant color mappings ---- */

      :host([variant='state-tax-credit']) .badge {
        background-color: var(--md-sys-color-primary);
        color: var(--md-sys-color-on-primary);
      }

      :host([variant='corporate-match']) .badge {
        background-color: var(--md-sys-color-secondary);
        color: var(--md-sys-color-on-secondary);
      }

      :host([variant='civic-reputation']) .badge {
        background-color: var(--md-sys-color-tertiary);
        color: var(--md-sys-color-on-tertiary);
      }

      :host([variant='local-bounty']) .badge {
        background-color: var(--md-sys-color-surface-variant);
        color: var(--md-sys-color-on-surface-variant);
      }
    `,
  ];

  protected override render() {
    const displayLabel = this.label ?? DEFAULT_LABELS[this.variant] ?? nothing;

    return html`
      <span class="badge" part="badge" role="status">
        ${displayLabel}
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'crtr-badge': CrtrBadge;
  }
}
