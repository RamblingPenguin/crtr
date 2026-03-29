# ADR-0008: Weekday Corporate Leave Labor Model

## Status

Accepted

## Domain

Policy / Product

## Context

Traditional volunteering relies on an over-tapped, privileged demographic that
donates weekend hours. This creates a "civic tax" on working families while
completely underutilizing the professional weekday workforce — particularly the
massive corporate campuses in the Portland metro area (Nike, Intel, Columbia
Sportswear, Daimler).

These companies already offer paid civic leave as an employee benefit but lack a
structured way to deploy teams or quantify the tax impact.

## Decision

Optimize the primary user journey and B2B employer dashboard for **corporate
employers who offer paid civic leave**, allowing them to deploy teams during
the workweek and capture the resulting state tax credit.

### Key UI/UX Implications

- Mission scheduling UI should default to weekday time slots (Tuesday–Thursday)
- The Employer Dashboard must display aggregated team hours and projected
  tax credit value prominently
- Marketing copy should frame CRTR as a tool for "Protected Civic Leave"
  (a formal employee benefit), not as weekend volunteering

## Constraints

- **REQUIRED:** Marketing copy and UI flows must prioritize weekday deployments.
- **FORBIDDEN:** Do not frame CRTR strictly as "weekend community service."
- **REQUIRED:** The Employer Dashboard must calculate and display projected
  tax credit value based on `hours × regional minimum wage`.

## Consequences

### Positive
- Taps into a massive, underutilized labor pool (weekday corporate workforce)
- Creates a direct financial incentive for corporate adoption
- Positions CRTR as an HR/benefits tool rather than a charity platform

### Negative
- Weekend-only volunteers may feel de-prioritized in the UX
- Requires building a B2B dashboard for employer HR teams
