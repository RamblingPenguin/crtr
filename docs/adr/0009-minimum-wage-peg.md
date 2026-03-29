# ADR-0009: Minimum Wage Peg for Tax Credits

## Status

Accepted

## Domain

Policy / Economics

## Context

Allowing agencies or citizens to set variable rates for labor creates a chaotic
open market, introduces severe fraud vectors (inflated hours at inflated rates),
and makes state budgeting impossible. The legislature needs a fixed, predictable
formula to model fiscal impact before voting on a tax credit bill.

## Decision

Every verified hour on the CRTR ledger is **strictly pegged to the regional minimum
wage** for the tax credit calculation.

### The Formula

```
Tax Credit = Verified Hours × Regional Minimum Wage
```

There are no exceptions, no negotiation, and no market dynamics.

### Why This Works Politically

- The state receives **expert-tier labor at baseline cost** — a volunteer with 20
  years of landscaping experience generates the same credit as a first-time teenager.
  The ROI is massively positive for the state.
- Budget officers can model the fiscal impact with a simple multiplication.
- The formula is trivially auditable — no complex rate schedules to verify.

## Constraints

- **FORBIDDEN:** Do not build bidding systems, variable hourly rates, "surge pricing,"
  or negotiated compensation into the smart contracts or UI.
- **FORBIDDEN:** Do not display rate information other than the current state minimum
  wage in any UI component.
- **REQUIRED:** The formula `Hours × Regional Minimum Wage = Credit` is the only
  financial calculation in the system.

## Consequences

### Positive
- Drastically simplifies state budgeting and legislative modeling
- Eliminates fraud vectors related to rate manipulation
- Makes the system trivially auditable by the Dept of Revenue

### Negative
- Highly skilled volunteers (e.g., certified arborists) receive no premium
  for their expertise
- The credit value may feel insufficient in high-cost-of-living areas
