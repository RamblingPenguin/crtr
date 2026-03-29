# ADR-0001: Backend-less Architecture

## Status

Accepted

## Context

Hosting centralized servers (Node.js, Express, PostgreSQL) introduces recurring
taxpayer costs, security vulnerabilities, and state-owned single points of failure.
For a civic utility designed to be permanently adopted by state government, every
server is a budget line item that must be approved, maintained, and defended during
each legislative session.

Furthermore, centralized backends create custodial risk — the operator of the server
has privileged access to modify records, which undermines the auditability guarantees
that CRTR promises to state auditors.

## Decision

Use the **Algorand Virtual Machine (AVM)** via TealScript as the sole state machine
and database for all authoritative state transitions. Heavy metadata (mission
descriptions, schedules, images) will be stored off-chain via **IPFS**, with only
the Content Identifier (CID) pointer stored on-chain.

Client-side logic runs entirely in the browser using:
- **IndexedDB** (via `idb` wrapper) for local caching and offline queueing
- **Public Algorand Indexer APIs** (e.g., AlgoNode) for blockchain reads
- **IPFS HTTP Gateways** (e.g., Cloudflare) for metadata resolution

## AI Engineering Constraints

- **FORBIDDEN:** Do not generate Node.js backends, Express APIs, SQL database schemas,
  or REST endpoints.
- **FORBIDDEN:** Do not introduce server-side rendering (SSR) frameworks or middleware.
- **REQUIRED:** All state changes must be routed through the `CrtrRegistry` TealScript
  smart contract.
- **REQUIRED:** Use public, free-tier infrastructure (AlgoNode, IPFS gateways) to
  maintain zero operational cost.

## Consequences

### Positive
- Zero hosting cost for the state — no cloud budget approvals needed
- Immutable audit trail — no privileged operator can silently alter records
- Extreme simplicity — the entire "backend" is a single smart contract

### Negative
- Query capabilities are limited to what on-chain Box Storage and public indexers support
- IPFS resolution latency can vary depending on gateway load and CID availability
