# ADR-0006: Certification Gate & Decoupled State Machine

## Status

Accepted (Revised — see "Decoupled Model" below)

## Context

We must prevent fraudulent or unauthorized missions from minting valid state tax
credits. However, tightly coupling the mission lifecycle (creation → certification →
activation) with funding approval creates a bottleneck: agencies cannot organize
community work until a bureaucrat clicks "Approve."

The original design used a monolithic state machine:
`Pending → Certified (by ODR) → Active → Closed`

This was revised to **decouple** the existence of work from the funding of work.

## Decision

### The Decoupled Data Model

Separate the concepts into two distinct Box Maps:

1. **`activeMissions`** — The work. An authorized Agency can publish a mission
   that is instantly active. No auditor approval is required for the mission
   itself to exist.

2. **`missionSponsors`** — The funding. Any authorized funding entity (State,
   Corporate, Local) can independently attach a sponsorship to an existing mission.
   A compound key of `"MissionID:SponsorAddress"` allows multiple sponsors per mission.

### Access Control Roles

| Role             | Permissions                                          |
| ---------------- | ---------------------------------------------------- |
| Root Authority   | Register/deregister agencies, transfer root authority|
| Agency           | Create missions, manage session keys                 |
| Sponsor          | Attach/manage sponsorship allocations                |
| Citizen          | Submit offline receipts to claim sponsor rewards     |

### State Enforcement

- Smart contract `assert()` is used for all state transitions and access control
- All on-chain mutations fail atomically if any assertion is violated

## AI Engineering Constraints

- **REQUIRED:** Missions and Sponsorships must be separate Box Maps.
- **REQUIRED:** A mission can exist without any sponsors ("Civic Reputation" mode).
- **REQUIRED:** Enforce `assert()` checks on every state-mutating method.
- **FORBIDDEN:** Do not couple the existence of a mission to the approval of funding.

## Consequences

### Positive
- Agencies can publish missions without waiting for state bureaucratic approval
- Multiple sponsors can independently stack funding on the same mission
- Unsponsored missions still generate an immutable civic reputation record
- The UI can clearly communicate "State Tax Credit" vs. "Civic Reputation Only"

### Negative
- Shifts the burden of clarity to the frontend — the UI must transparently
  display sponsorship status before a volunteer commits their time
