# CRTR Agent System Prompt

This file is the **master system prompt** for all AI coding agents operating within
the CRTR repository. Read this file in its entirety before writing any code.

---

## Project Identity

**CRTR** (Civic Resilience & Task Registry) is a backend-less, decentralized public
utility designed to unblock municipal maintenance backlogs. It uses the Algorand
blockchain as its sole state machine, browser-native APIs for authentication and
storage, and Lit Web Components with Material Design 3 for the UI.

**License:** AGPL-3.0-only. All file headers and package configurations must reflect
this license.

---

## Continuous Operating Directives

These directives are **strictly enforced** throughout all phases of this project.

### 1. The Platform is the Framework

Default to modern web standards and browser-native APIs over third-party libraries.

- **Use:** WebAuthn, IndexedDB, Web Components, Geolocation API, Service Workers,
  `navigator.credentials`, `crypto.subtle`, `AbortSignal.timeout()`
- **Avoid:** Heavy framework abstractions when native APIs suffice

### 2. Performance KPIs

A small dependency footprint and lightning-fast application speed are critical.

- Optimize for low-bandwidth, high-latency field environments (state parks, rural areas)
- Optimize for battery preservation on mobile devices (OLED dark mode, GPS caching)
- Minimize JavaScript bundle size — every imported kilobyte must justify its weight

### 3. Reference-Level Quality

This is an AGPL-3.0 open-source civic tech project. All code will be publicly visible
and highly scrutinized by state auditors and senior engineers.

- Write clean, deeply documented, and defensively engineered code
- Use JSDoc comments on all public-facing interfaces and functions
- Include inline comments explaining *why*, not just *what*
- Handle error cases explicitly — never swallow exceptions silently

### 4. Living Documentation

After any extensive architectural or structural change, autonomously update:

- This `agents.md` file (if new constraints or patterns are established)
- The root `README.md` (if the monorepo structure or build commands change)

### 5. Contextual Lazy-Loading of ADRs

Reference the ADR catalog in `docs/adr/` for context, but only pull specific ADRs
into your active context when they are directly relevant to the current task.

### 6. Scratch & Intermediate Files

AI-assisted development generates intermediate artifacts (plans, task lists,
scratch scripts, orchestration prompts). These **must never be committed** to
version control.

#### Where to Put Intermediate Files

| File Type                          | Location                        | Gitignored? |
| ---------------------------------- | ------------------------------- | ----------- |
| Implementation plans               | `.scratch/` in workspace root   | ✅ Yes      |
| Task checklists / TODO trackers    | `.scratch/` in workspace root   | ✅ Yes      |
| Walkthrough summaries              | `.scratch/` in workspace root   | ✅ Yes      |
| Agent orchestration prompts        | `docs/prompts/`                 | ✅ Yes      |
| One-off debug/test scripts         | `.scratch/` in workspace root   | ✅ Yes      |
| Temporary data files               | `.scratch/` in workspace root   | ✅ Yes      |

#### Rules

- **NEVER** create `PLAN.md`, `TODO.md`, `TASK.md`, `implementation_plan.md`,
  `walkthrough.md`, or `task.md` in any tracked directory. They are globally
  gitignored, but naming them this way in source directories is confusing.
- **Use `.scratch/`** at the workspace root for any throwaway files. This directory
  is gitignored and safe for scratch work.
- **`docs/prompts/`** is reserved for AI orchestration prompts (agent handoff
  instructions). It is gitignored. Do not place source code or documentation
  meant for humans here.
- **`docs/adr/`** is the only documentation directory that IS committed.
  ADRs are permanent architectural records.

## Hard Constraints (Violations Will Break the Architecture)

### FORBIDDEN Technologies

| Category        | Forbidden                                                    | Use Instead                        |
| --------------- | ------------------------------------------------------------ | ---------------------------------- |
| Backend         | Node.js servers, Express, SQL databases, REST APIs           | Algorand AVM + client-side logic   |
| UI Framework    | React, Angular, Vue, Svelte                                  | Lit Web Components                 |
| CSS Framework   | Tailwind, Bootstrap, Bulma                                   | Material Design 3 CSS variables    |
| State Management| Redux, MobX, Zustand                                        | Lit reactive properties + IndexedDB|
| Authentication  | Passwords, seed phrases, OAuth flows, Firebase Auth          | WebAuthn PRF extension             |
| Local Storage   | `localStorage` (blocking, size-limited)                      | IndexedDB via `idb` wrapper        |
| Crypto Wallets  | MetaMask, WalletConnect, browser extensions                  | WebAuthn-derived Ed25519 keypairs  |

### REQUIRED Patterns

- **All state changes** must route through the Algorand Smart Contract (TealScript).
  Never write application state to a centralized database.
- **Offline queue payloads**, not raw Algorand transactions (they expire after ~55 min).
  Construct and sign transactions only when connectivity is restored.
- **Replay protection** via BoxMap of `claimedReceipts` keyed by `SHA256(signature)`.
- **Smart contract `assert()`** for all state transitions and access control checks.
- **Decoupled data model:** Missions (the work) and Sponsorships (the funding) are
  separate Box Maps. A mission can exist without any sponsors.

---

## Monorepo Workspace Rules

| Package             | Purpose                                               | May Import From            |
| ------------------- | ----------------------------------------------------- | -------------------------- |
| `@crtr/contracts`   | TealScript smart contracts + Vitest suites             | (none — leaf dependency)   |
| `@crtr/sdk`         | Auth, sync, DB wrappers, IPFS schemas                  | `algosdk`, `idb`           |
| `@crtr/ui`          | Shared Lit components + M3 design tokens               | `lit`, `@material/web`     |
| `@crtr/pwa`         | The main offline-first application                     | `@crtr/sdk`, `@crtr/ui`   |
| `@crtr/website`     | The marketing/pitch site                               | `@crtr/ui`                 |

- All cross-package dependencies use `workspace:*` protocol.
- Never bypass the Turborepo dependency graph.
- The `@crtr/pwa` app should rarely import `algosdk` directly — route through `@crtr/sdk`.

---

## Design System: "Crater & Canopy"

### Typography
- **Primary:** Public Sans (USWDS open-source typeface)
- **Fallback:** `system-ui, -apple-system, sans-serif`

### Color Palette (Material Design 3 Tokens)

| Role              | Light Mode     | Dark Mode      | Semantic Use                        |
| ----------------- | -------------- | -------------- | ----------------------------------- |
| **Primary**       | `#0060A9`      | `#A2C9FF`      | Crater Blue — actions, app bars     |
| **Secondary**     | `#2E6B3A`      | `#95D69A`      | Larch Green — success, verified     |
| **Tertiary**      | `#924B00`      | `#FFBB7A`      | Infrastructure Orange — warnings    |
| **Surface**       | `#FDFBFF`      | `#1A1C1E`      | Backgrounds                         |

### UI/UX Principles
- **Website:** System-default (Light/Dark mode), maintaining a high-contrast enterprise whitepaper aesthetic
- **PWA:** System-default, optimized for dark mode (OLED battery savings)
- **Field controls** (QR Scanner FAB, check-in buttons) must be large enough for
  work gloves in outdoor environments
- All interactive elements must pass WCAG 2.1 AA contrast requirements

---

## Data Schema Standards

- **On-chain metadata:** Minimized. Only budget math, status, and IPFS CID pointers.
- **Off-chain IPFS payloads:** Must comply with **Schema.org JSON-LD** (`@type: Event`)
  and **Open311 GeoReport v2** for municipal interoperability.
- **Mission types supported:** `scheduled-event`, `continuous-drop-in`, `adopt-a-spot`,
  `remote-task`

---

## Political & Policy Constraints

These constraints are as architecturally important as the technical ones. Violating
them can kill the project's legislative viability.

- **No crypto jargon** in public-facing copy. Use "civic ledger", "cryptographic audit",
  "biometric verification" — never "tokenomics", "DeFi", or "Web3".
- **Triage scope only.** Missions must involve high-volume, low-skill manual labor.
  Never show heavy machinery, power lines, or skilled trades in UI mockups.
- **Minimum wage peg.** Never build bidding, variable rates, or surge pricing.
  Formula is strictly `Hours × Regional Minimum Wage = Credit`.
- **Non-displacement.** CRTR unblocks union labor; it does not replace it.
- **Bipartisan framing.** GOP hears "local, independent, no new bureaucracy";
  Democrats hear "equity, resilience, community engagement".
