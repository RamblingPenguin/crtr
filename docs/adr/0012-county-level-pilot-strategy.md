# ADR-0012: County-Level Pilot Strategy

## Status

Accepted

## Domain

Policy / Go-To-Market

## Context

Pitching a statewide, multi-million-dollar infrastructure overhaul on Day 1 triggers
massive bureaucratic friction, budget office audits, and multi-year RFP cycles.
Government procurement is designed to resist exactly this kind of "big bang" proposal.

Oregon's 36 counties operate with significant local autonomy. A single county
commissioner or city council member can greenlight a pilot program without requiring
approval from Salem.

## Decision

Structure the initial deployment as a **localized, zero-cost pilot** targeting a
specific county-level crisis or partnership.

### Pilot Candidates

- **Multnomah County:** Emergency cooling center staffing (climate resilience)
- **Portland PBOT:** Bike lane clearing and storm drain maintenance
- **Hood River County:** Post-wildfire trail restoration
- **Neighborhood Associations:** Saturday cleanup events (any county)

### Technical Implications

- The `rootAuthority` in the smart contract must support **delegating to specific
  municipal boundaries** rather than assuming a single statewide deployment.
- The IPFS metadata schema must include geographic boundary metadata to restrict
  missions to authorized jurisdictions.
- The client-side indexer must support filtering by geographic boundary (via Turf.js
  bounding box queries).

## Constraints

- **REQUIRED:** The smart contract architecture must support localized, boundary-scoped
  agency registrations from Day 1.
- **FORBIDDEN:** Do not design the system assuming a monolithic statewide rollout.
- **REQUIRED:** Initial marketing materials must emphasize the zero-cost, no-risk
  nature of the pilot.

## Consequences

### Positive
- Dramatically lowers the political risk of adoption
- Generates real-world data ("1,200 verified hours") for the legislative pitch
- Allows iterative improvement before scaling statewide

### Negative
- Impact is localized — statewide change requires a separate legislative push
- Multiple county pilots may diverge in scope or expectations
