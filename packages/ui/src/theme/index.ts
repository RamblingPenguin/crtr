/**
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * CRTR "Crater & Canopy" Design System — Theme Export
 *
 * Exposes a 'themeStyles' placeholder for backward-compatibility with Lit components,
 * while globally injecting M3 design tokens into the document head to allow
 * both 'prefers-color-scheme' device defaults AND manual 'data-theme' application overrides.
 *
 * @module
 */
import { css } from 'lit';

const styleTheme = `
  /* ================================================================
   * LIGHT MODE (default & manually forced)
   * ================================================================ */
  :root, :root[data-theme="light"] {
    --md-sys-color-primary: #0060A9;
    --md-sys-color-on-primary: #FFFFFF;
    --md-sys-color-primary-container: #D2E4FF;
    --md-sys-color-on-primary-container: #001C38;

    --md-sys-color-secondary: #2E6B3A;
    --md-sys-color-on-secondary: #FFFFFF;
    --md-sys-color-secondary-container: #B1F1B5;
    --md-sys-color-on-secondary-container: #002108;

    --md-sys-color-tertiary: #924B00;
    --md-sys-color-on-tertiary: #FFFFFF;
    --md-sys-color-tertiary-container: #FFDCC3;
    --md-sys-color-on-tertiary-container: #301400;

    --md-sys-color-error: #BA1A1A;
    --md-sys-color-on-error: #FFFFFF;
    --md-sys-color-error-container: #FFDAD6;
    --md-sys-color-on-error-container: #410002;

    --md-sys-color-surface: #FDFBFF;
    --md-sys-color-on-surface: #1A1C1E;
    --md-sys-color-surface-variant: #DFE2EB;
    --md-sys-color-on-surface-variant: #43474E;

    --md-sys-color-surface-container-lowest: #FFFFFF;
    --md-sys-color-surface-container-low: #F6F3F8;
    --md-sys-color-surface-container: #F0EDF2;
    --md-sys-color-surface-container-high: #EBE8ED;
    --md-sys-color-surface-container-highest: #E5E2E7;

    --md-sys-color-surface-tint: #0060A9;
    --md-sys-color-surface-dim: #DBD9DE;

    --md-sys-color-inverse-surface: #2F3033;
    --md-sys-color-inverse-on-surface: #F1F0F4;
    --md-sys-color-inverse-primary: #A2C9FF;

    --md-sys-color-outline: #73777F;
    --md-sys-color-outline-variant: #C3C6CF;

    --md-sys-color-scrim: #000000;
    --md-sys-color-shadow: #000000;

    --md-sys-color-background: #FDFBFF;
    --md-sys-color-on-background: #1A1C1E;

    /* ---- Typography ---- */
    --md-sys-typescale-font-family-plain: 'Public Sans', system-ui, -apple-system, sans-serif;
    --md-sys-typescale-font-family-brand: 'Public Sans', system-ui, -apple-system, sans-serif;

    /* Display */
    --md-sys-typescale-display-large-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-display-large-size: 3.5625rem;
    --md-sys-typescale-display-large-line-height: 4rem;
    --md-sys-typescale-display-large-weight: 400;
    --md-sys-typescale-display-large-tracking: -0.015625rem;

    --md-sys-typescale-display-medium-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-display-medium-size: 2.8125rem;
    --md-sys-typescale-display-medium-line-height: 3.25rem;
    --md-sys-typescale-display-medium-weight: 400;
    --md-sys-typescale-display-medium-tracking: 0;

    --md-sys-typescale-display-small-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-display-small-size: 2.25rem;
    --md-sys-typescale-display-small-line-height: 2.75rem;
    --md-sys-typescale-display-small-weight: 400;
    --md-sys-typescale-display-small-tracking: 0;

    /* Headline */
    --md-sys-typescale-headline-large-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-headline-large-size: 2rem;
    --md-sys-typescale-headline-large-line-height: 2.5rem;
    --md-sys-typescale-headline-large-weight: 400;
    --md-sys-typescale-headline-large-tracking: 0;

    --md-sys-typescale-headline-medium-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-headline-medium-size: 1.75rem;
    --md-sys-typescale-headline-medium-line-height: 2.25rem;
    --md-sys-typescale-headline-medium-weight: 400;
    --md-sys-typescale-headline-medium-tracking: 0;

    --md-sys-typescale-headline-small-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-headline-small-size: 1.5rem;
    --md-sys-typescale-headline-small-line-height: 2rem;
    --md-sys-typescale-headline-small-weight: 400;
    --md-sys-typescale-headline-small-tracking: 0;

    /* Title */
    --md-sys-typescale-title-large-font: var(--md-sys-typescale-font-family-brand);
    --md-sys-typescale-title-large-size: 1.375rem;
    --md-sys-typescale-title-large-line-height: 1.75rem;
    --md-sys-typescale-title-large-weight: 400;
    --md-sys-typescale-title-large-tracking: 0;

    --md-sys-typescale-title-medium-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-title-medium-size: 1rem;
    --md-sys-typescale-title-medium-line-height: 1.5rem;
    --md-sys-typescale-title-medium-weight: 500;
    --md-sys-typescale-title-medium-tracking: 0.009375rem;

    --md-sys-typescale-title-small-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-title-small-size: 0.875rem;
    --md-sys-typescale-title-small-line-height: 1.25rem;
    --md-sys-typescale-title-small-weight: 500;
    --md-sys-typescale-title-small-tracking: 0.00625rem;

    /* Body */
    --md-sys-typescale-body-large-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-body-large-size: 1rem;
    --md-sys-typescale-body-large-line-height: 1.5rem;
    --md-sys-typescale-body-large-weight: 400;
    --md-sys-typescale-body-large-tracking: 0.03125rem;

    --md-sys-typescale-body-medium-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-body-medium-size: 0.875rem;
    --md-sys-typescale-body-medium-line-height: 1.25rem;
    --md-sys-typescale-body-medium-weight: 400;
    --md-sys-typescale-body-medium-tracking: 0.015625rem;

    --md-sys-typescale-body-small-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-body-small-size: 0.75rem;
    --md-sys-typescale-body-small-line-height: 1rem;
    --md-sys-typescale-body-small-weight: 400;
    --md-sys-typescale-body-small-tracking: 0.025rem;

    /* Label */
    --md-sys-typescale-label-large-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-label-large-size: 0.875rem;
    --md-sys-typescale-label-large-line-height: 1.25rem;
    --md-sys-typescale-label-large-weight: 500;
    --md-sys-typescale-label-large-tracking: 0.00625rem;

    --md-sys-typescale-label-medium-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-label-medium-size: 0.75rem;
    --md-sys-typescale-label-medium-line-height: 1rem;
    --md-sys-typescale-label-medium-weight: 500;
    --md-sys-typescale-label-medium-tracking: 0.03125rem;

    --md-sys-typescale-label-small-font: var(--md-sys-typescale-font-family-plain);
    --md-sys-typescale-label-small-size: 0.6875rem;
    --md-sys-typescale-label-small-line-height: 1rem;
    --md-sys-typescale-label-small-weight: 500;
    --md-sys-typescale-label-small-tracking: 0.03125rem;

    /* ---- Shape ---- */
    --md-sys-shape-corner-none: 0;
    --md-sys-shape-corner-extra-small: 0.25rem;
    --md-sys-shape-corner-small: 0.5rem;
    --md-sys-shape-corner-medium: 0.75rem;
    --md-sys-shape-corner-large: 1rem;
    --md-sys-shape-corner-extra-large: 1.75rem;
    --md-sys-shape-corner-full: 624.9375rem;

    /* ---- Elevation ---- */
    --md-sys-elevation-0: none;
    --md-sys-elevation-1: 0 1px 2px 0 rgba(0, 0, 0, 0.3),
                          0 1px 3px 1px rgba(0, 0, 0, 0.15);
    --md-sys-elevation-2: 0 1px 2px 0 rgba(0, 0, 0, 0.3),
                          0 2px 6px 2px rgba(0, 0, 0, 0.15);
    --md-sys-elevation-3: 0 1px 3px 0 rgba(0, 0, 0, 0.3),
                          0 4px 8px 3px rgba(0, 0, 0, 0.15);
    --md-sys-elevation-4: 0 2px 3px 0 rgba(0, 0, 0, 0.3),
                          0 6px 10px 4px rgba(0, 0, 0, 0.15);
    --md-sys-elevation-5: 0 4px 4px 0 rgba(0, 0, 0, 0.3),
                          0 8px 12px 6px rgba(0, 0, 0, 0.15);

    /* ---- Motion ---- */
    --md-sys-motion-duration-short1: 50ms;
    --md-sys-motion-duration-short2: 100ms;
    --md-sys-motion-duration-short3: 150ms;
    --md-sys-motion-duration-short4: 200ms;
    --md-sys-motion-duration-medium1: 250ms;
    --md-sys-motion-duration-medium2: 300ms;
    --md-sys-motion-duration-medium3: 350ms;
    --md-sys-motion-duration-medium4: 400ms;
    --md-sys-motion-duration-long1: 450ms;
    --md-sys-motion-duration-long2: 500ms;

    --md-sys-motion-easing-standard: cubic-bezier(0.2, 0, 0, 1);
    --md-sys-motion-easing-standard-decelerate: cubic-bezier(0, 0, 0, 1);
    --md-sys-motion-easing-standard-accelerate: cubic-bezier(0.3, 0, 1, 1);
    --md-sys-motion-easing-emphasized: cubic-bezier(0.2, 0, 0, 1);
    --md-sys-motion-easing-emphasized-decelerate: cubic-bezier(0.05, 0.7, 0.1, 1);
    --md-sys-motion-easing-emphasized-accelerate: cubic-bezier(0.3, 0, 0.8, 0.15);
  }

  /* ================================================================
   * DARK MODE (system preference or manually forced)
   * ================================================================ */
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --md-sys-color-primary: #A2C9FF;
      --md-sys-color-on-primary: #00315C;
      --md-sys-color-primary-container: #004882;
      --md-sys-color-on-primary-container: #D2E4FF;

      --md-sys-color-secondary: #95D69A;
      --md-sys-color-on-secondary: #003913;
      --md-sys-color-secondary-container: #0D5224;
      --md-sys-color-on-secondary-container: #B1F1B5;

      --md-sys-color-tertiary: #FFBB7A;
      --md-sys-color-on-tertiary: #4E2600;
      --md-sys-color-tertiary-container: #6F3800;
      --md-sys-color-on-tertiary-container: #FFDCC3;

      --md-sys-color-error: #FFB4AB;
      --md-sys-color-on-error: #690005;
      --md-sys-color-error-container: #93000A;
      --md-sys-color-on-error-container: #FFDAD6;

      --md-sys-color-surface: #1A1C1E;
      --md-sys-color-on-surface: #E3E2E6;
      --md-sys-color-surface-variant: #43474E;
      --md-sys-color-on-surface-variant: #C3C6CF;

      --md-sys-color-surface-container-lowest: #0F1113;
      --md-sys-color-surface-container-low: #1E2022;
      --md-sys-color-surface-container: #222427;
      --md-sys-color-surface-container-high: #2D2F31;
      --md-sys-color-surface-container-highest: #38393C;

      --md-sys-color-surface-tint: #A2C9FF;
      --md-sys-color-surface-dim: #1A1C1E;

      --md-sys-color-inverse-surface: #E3E2E6;
      --md-sys-color-inverse-on-surface: #2F3033;
      --md-sys-color-inverse-primary: #0060A9;

      --md-sys-color-outline: #8D9199;
      --md-sys-color-outline-variant: #43474E;

      --md-sys-color-scrim: #000000;
      --md-sys-color-shadow: #000000;

      --md-sys-color-background: #1A1C1E;
      --md-sys-color-on-background: #E3E2E6;
    }
  }

  :root[data-theme="dark"] {
    --md-sys-color-primary: #A2C9FF;
    --md-sys-color-on-primary: #00315C;
    --md-sys-color-primary-container: #004882;
    --md-sys-color-on-primary-container: #D2E4FF;

    --md-sys-color-secondary: #95D69A;
    --md-sys-color-on-secondary: #003913;
    --md-sys-color-secondary-container: #0D5224;
    --md-sys-color-on-secondary-container: #B1F1B5;

    --md-sys-color-tertiary: #FFBB7A;
    --md-sys-color-on-tertiary: #4E2600;
    --md-sys-color-tertiary-container: #6F3800;
    --md-sys-color-on-tertiary-container: #FFDCC3;

    --md-sys-color-error: #FFB4AB;
    --md-sys-color-on-error: #690005;
    --md-sys-color-error-container: #93000A;
    --md-sys-color-on-error-container: #FFDAD6;

    --md-sys-color-surface: #1A1C1E;
    --md-sys-color-on-surface: #E3E2E6;
    --md-sys-color-surface-variant: #43474E;
    --md-sys-color-on-surface-variant: #C3C6CF;

    --md-sys-color-surface-container-lowest: #0F1113;
    --md-sys-color-surface-container-low: #1E2022;
    --md-sys-color-surface-container: #222427;
    --md-sys-color-surface-container-high: #2D2F31;
    --md-sys-color-surface-container-highest: #38393C;

    --md-sys-color-surface-tint: #A2C9FF;
    --md-sys-color-surface-dim: #1A1C1E;

    --md-sys-color-inverse-surface: #E3E2E6;
    --md-sys-color-inverse-on-surface: #2F3033;
    --md-sys-color-inverse-primary: #0060A9;

    --md-sys-color-outline: #8D9199;
    --md-sys-color-outline-variant: #43474E;

    --md-sys-color-scrim: #000000;
    --md-sys-color-shadow: #000000;

    --md-sys-color-background: #1A1C1E;
    --md-sys-color-on-background: #E3E2E6;
  }
`;

// Inject into the document globally, since CSS custom properties pierce Shadow DOM naturally.
if (typeof document !== 'undefined' && !document.getElementById('crtr-m3-theme')) {
  const styleEl = document.createElement('style');
  styleEl.id = 'crtr-m3-theme';
  styleEl.textContent = styleTheme;
  document.head.appendChild(styleEl);
}

// Export empty CSSResult for backward compatibility with 'static styles = [themeStyles]' arrays
export const themeStyles = css` `;
