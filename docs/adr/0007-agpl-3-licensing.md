# ADR-0007: AGPL-3.0 Public Interest Licensing

## Status

Accepted

## Context

A permissive license (MIT, Apache 2.0) allows private vendors to fork the protocol,
modify it behind closed doors, and sell it back to the state as proprietary software.
This "embrace, extend, extinguish" pattern has killed multiple civic tech projects.

CRTR is designed as a **permanent public utility**. The code must remain open, auditable,
and modifiable by the public in perpetuity — even if the original maintainers abandon
the project.

## Decision

Adopt the **GNU Affero General Public License v3.0 (AGPL-3.0-only)**.

### Why AGPL-3.0 (Not GPL-3.0)

Standard GPL-3.0 has the "SaaS Loophole" — a vendor can modify the code, run it on
their servers, and serve it to users over a network without ever releasing their
modifications. AGPL-3.0 closes this loophole: any modifications to the code served
over a network must be made available to the users of that network service.

### Compatibility

AGPL-3.0 is compatible with:
- Internal government use (agencies can deploy without worrying about copyleft)
- Corporate integration (employers can use the PWA without license obligations,
  as they are end-users, not redistributors)
- Open-source contributions (contributors retain their rights under the AGPL)

## AI Engineering Constraints

- **REQUIRED:** All file headers must include the AGPL-3.0-only license notice.
- **REQUIRED:** All `package.json` files must declare `"license": "AGPL-3.0-only"`.
- **FORBIDDEN:** Do not introduce dependencies with licenses incompatible with
  AGPL-3.0 (e.g., SSPL, proprietary licenses, CPAL).

## Consequences

### Positive
- Permanent vendor capture protection — no one can make CRTR proprietary
- State auditors can verify the exact code running the protocol
- Codifies the project's public interest mission in law

### Negative
- Some corporate contributors may be hesitant due to AGPL's copyleft requirements
- Requires careful license compatibility review for all third-party dependencies
