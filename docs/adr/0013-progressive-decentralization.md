# ADR-0013: Progressive Decentralization

## Status

Accepted

## Domain

Policy / Governance

## Context

If CRTR waits for state legislative approval before launching, it will die in a
multi-year committee review process. Civic infrastructure projects that ask for
permission first rarely survive the procurement cycle.

However, launching a fully decentralized protocol without any early-stage quality
control risks polluting the ledger with fraudulent or unverified data, which would
undermine the credibility needed for eventual legislative adoption.

## Decision

Launch the protocol with a single, centrally controlled **Root Authority** wallet
(the "Shadow Ledger" model) and progressively decentralize as adoption grows.

### Phase 1: Shadow Ledger (Bootstrap)

- The project creator's personal hardware wallet is the Root Authority.
- Agencies are manually vetted via a Web2 intake form.
- The Root Authority executes `registerAgency` transactions to whitelist
  verified organizations.
- Volunteers log hours on-chain, but the state has not yet agreed to the tax credit.
- The immutable ledger is building a "Shadow Record" of uncompensated civic labor.

### Phase 2: Data-Driven Pitch

- After 6–12 months, walk into the State Capitol with the live dashboard.
- Present cryptographically verified data: "Citizens logged 1,200 hours of
  infrastructure maintenance. Here is the proof."
- The conversation shifts from theoretical software risk to proven, existing asset.

### Phase 3: Cryptographic Key Rotation (Handoff)

- The State of Oregon provisions their own enterprise multi-sig wallet.
- The project creator calls `transferRootAuthority(newStateAddress)`.
- The smart contract permanently revokes the creator's privileges and transfers
  governance to the state.
- Zero downtime. Trustless handover.

## AI Engineering Constraints

- **REQUIRED:** The smart contract MUST include a `transferRootAuthority(Address)`
  method that permanently replaces the Root Authority.
- **REQUIRED:** The method must be callable only by the current Root Authority.
- **REQUIRED:** The method must be a one-way, irreversible operation — no
  "transfer back" capability without the new authority's consent.
- **REQUIRED:** The system must gracefully handle hours logged before a formal
  state tax credit is legally enacted (these are "Civic Reputation" hours).

## Consequences

### Positive
- Bypasses multi-year legislative procurement cycles
- Builds undeniable empirical evidence for the pitch
- Cryptographic handoff is cleaner and more secure than handing over passwords
  or seed phrases

### Negative
- During the bootstrap phase, the system has a single point of trust
  (the project creator)
- Early adopters must understand that tax credits are not yet legislatively guaranteed
