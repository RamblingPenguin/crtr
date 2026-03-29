# ADR-0010: Triage Scope & Union Deconfliction

## Status

Accepted

## Domain

Policy / Labor Relations

## Context

If CRTR is perceived as a tool to **replace unionized state workers** or bypass
prevailing wage laws, it will be instantly killed in legislative committee. Oregon
has strong public-sector unions (SEIU, AFSCME, IBEW) with significant political
influence. Any perceived threat to union jobs will generate immediate opposition.

Furthermore, tasks involving heavy machinery, structural work, electrical systems,
or skilled trades introduce massive **worker's compensation liabilities** that the
state is unwilling to absorb for volunteer labor.

## Decision

CRTR is strictly a **"triage" protocol**. Missions are restricted to high-volume,
low-skill manual labor that clears the backlog blocking skilled union crews.

### Permitted Mission Types

- Invasive vegetation removal (English Ivy, blackberry)
- Trail clearing and light debris removal
- Storm drain cleaning (external, ground-level)
- Emergency shelter intake coordination
- Administrative 311 dispatch processing
- Community event setup and logistics

### Explicitly Excluded

- Heavy machinery operation (backhoes, chainsaws)
- Electrical work (power lines, traffic signals)
- Structural repairs (bridges, buildings, retaining walls)
- Skilled trades (plumbing, HVAC, welding)
- Hazmat or chemical handling

## Constraints

- **FORBIDDEN:** Example projects and UI mockups must never show tasks involving
  heavy machinery, power lines, structural concrete, or skilled trades.
- **FORBIDDEN:** Do not build UI components that allow agencies to post missions
  outside the triage scope (enforced by IPFS metadata validation).
- **REQUIRED:** The CRTR narrative must explicitly frame volunteer labor as
  "unblocking union crews" — not replacing them.

## Consequences

### Positive
- De-risks legislative adoption by eliminating union opposition
- Drastically reduces worker's compensation liability for volunteer labor
- Maintains clear scope boundaries for state auditing

### Negative
- Limits the range of tasks CRTR can address
- May frustrate users who want to contribute to more complex projects
