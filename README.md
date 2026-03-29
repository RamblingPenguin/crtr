# CRTR: Civic Resilience & Task Registry

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

**CRTR** (pronounced *"Crater"*) is a decentralized, backend-less protocol designed to
clear municipal maintenance backlogs by incentivizing and verifying **Weekday Civic Leave**.

Built initially for the State of Oregon, CRTR provides a cryptographically secure ledger
that allows local municipalities to post infrastructure tasks, and allows citizens
(and their employers) to earn state tax credits for completing them.

---

## The Core Problem

State and local governments face massive infrastructure and wildfire-mitigation backlogs.
Simultaneously, traditional volunteering relies on a shrinking pool of weekend labor,
creating a "civic tax" on working families and completely underutilizing the professional
skills of the weekday workforce.

## The Protocol Solution

CRTR digitizes and decentralizes the civic work queue:

1. **The Local Agency** (e.g., Parks Dept.) publishes a mission to the CRTR network.
2. **Sponsors** (State, Corporate, or Local) independently attach funding to missions.
3. **The Citizen** uses biometric Passkeys (WebAuthn) to check in and securely claim
   their verified hours on the Algorand blockchain.
4. **The Employer** (if providing paid civic leave) claims a state tax credit strictly
   indexed to the regional minimum wage.

By indexing the credit to the minimum wage, the state receives expert-tier labor at
a baseline cost, generating a massive ROI for taxpayers while entirely eliminating
the bureaucracy of paper timesheets and manual audits.

---

## Technical Architecture

CRTR is built as a **Public Interest Technology** stack. It is a "backend-less" monorepo
that relies on smart contracts for state management and local device storage for
offline resilience.

| Layer             | Technology                                           |
| ----------------- | ---------------------------------------------------- |
| **Frontend**      | Lit Web Components + Material Design 3               |
| **Build System**  | pnpm workspaces + Turborepo + Vite                   |
| **Smart Contracts** | Algorand AVM (TealScript)                          |
| **Authentication** | WebAuthn / Passkeys (FaceID / TouchID / Windows Hello) |
| **Storage**       | Algorand Box Storage + IPFS + IndexedDB              |
| **License**       | AGPL-3.0                                             |

---

## Repository Structure

```text
crtr/
├── apps/
│   ├── pwa/                    # Offline-first Lit PWA (Rangers & Citizens)
│   └── website/                # Marketing / legislative pitch site
│
├── packages/
│   ├── contracts/              # Algorand TealScript Smart Contracts
│   ├── sdk/                    # Auth, sync, DB, and IPFS schema logic
│   └── ui/                     # Shared M3 components & design tokens
│
├── docs/
│   └── adr/                    # Architecture Decision Records (MADR)
│
├── agents.md                   # AI agent system prompt & constraints
├── turbo.json                  # Build pipeline orchestration
└── pnpm-workspace.yaml         # Workspace definitions
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v20+
- [pnpm](https://pnpm.io/) v9+
- [AlgoKit](https://developer.algorand.org/algokit/) (for local smart contract development)
- [Docker Desktop](https://www.docker.com/) (for AlgoKit LocalNet)

### Installation

```bash
# Clone the repository
git clone https://github.com/ramblingpenguin/crtr.git
cd crtr

# Install workspace dependencies
pnpm install

# Compile smart contracts and generate the TypeScript SDK
pnpm generate:sdk

# Start the development servers
pnpm dev
```

---

## Architecture Decision Records

All major architectural and policy decisions are documented as MADR files in
[`docs/adr/`](docs/adr/). These serve as both human documentation and machine-readable
context for AI coding agents working in this repository.

| ADR   | Title                              | Domain   |
| ----- | ---------------------------------- | -------- |
| 0001  | Backend-less Architecture          | Tech     |
| 0002  | Offline Cryptographic Receipts     | Tech     |
| 0003  | WebAuthn Passkey Authentication    | Tech     |
| 0004  | Monorepo Orchestration & CI/CD     | Tech     |
| 0005  | Lit Web Components & Material 3    | Tech     |
| 0006  | Certification Gate State Machine   | Tech     |
| 0007  | AGPL-3.0 Licensing                 | Tech     |
| 0008  | Weekday Corporate Leave Model      | Policy   |
| 0009  | Minimum Wage Peg                   | Policy   |
| 0010  | Triage Scope & Union Deconfliction | Policy   |
| 0011  | Bipartisan Brand Identity          | Policy   |
| 0012  | County-Level Pilot Strategy        | Policy   |
| 0013  | Progressive Decentralization       | Policy   |

---

## Contributing

We welcome contributions from engineers, designers, and civic organizers.
Please review the [Architecture Decision Records](docs/adr/) before proposing
changes to ensure alignment with the project's constraints.

All contributions must comply with the AGPL-3.0 license.

---

## License

Copyright © 2026 Daniel F Antal

This program is free software: you can redistribute it and/or modify it under
the terms of the **GNU Affero General Public License** as published by the
Free Software Foundation, version 3.

See [LICENSE](LICENSE) for the full text.
