/**
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * @crtr/ui — Barrel Export
 *
 * Public API surface for the CRTR "Crater & Canopy" design system.
 * Consumers import from this single entry point:
 *
 * ```ts
 * import { themeStyles, CrtrBadge, CrtrCard, CrtrLayout } from '@crtr/ui';
 * ```
 *
 * Importing this module also registers all custom elements in the
 * global `CustomElementRegistry` (via the `@customElement` decorator
 * side effects in each component module).
 *
 * @module
 */

// ---- Theme ----
export { themeStyles } from './theme/index.js';

// ---- Components ----
export { CrtrBadge } from './components/crtr-badge.js';
export type { BadgeVariant } from './components/crtr-badge.js';

export { CrtrCard } from './components/crtr-card.js';

export { CrtrLayout } from './components/crtr-layout.js';

export { CrtrQrGenerator } from './components/crtr-qr-generator.js';
export { CrtrQrScanner } from './components/crtr-qr-scanner.js';

export { CrtrAppSwitcher } from './components/crtr-app-switcher.js';
export type { UserRoles, RoleAffiliation } from './components/crtr-app-switcher.js';

export { CrtrOrgManager } from './components/crtr-org-manager.js';
export type { OrganizationMember } from './components/crtr-org-manager.js';
