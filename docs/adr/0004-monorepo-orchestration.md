# ADR-0004: Monorepo Orchestration & CI/CD

## Status

Accepted

## Context

Disconnected frontend, SDK, and smart contract repositories lead to type mismatches,
broken blockchain deployments, and impossibly complex release coordination. When the
TealScript smart contract ABI changes, every downstream consumer must update
simultaneously or risk deploying a frontend that calls non-existent contract methods.

## Decision

Use **pnpm workspaces** and **Turborepo** to manage all packages in a single monorepo.

### Workspace Structure

| Package            | Purpose                                           | Imports From           |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `@crtr/contracts`  | TealScript smart contracts + Vitest suites        | (none — leaf)          |
| `@crtr/sdk`        | Auth, sync, DB wrappers, IPFS schema interfaces  | `algosdk`, `idb`       |
| `@crtr/ui`         | Shared Lit components + M3 design tokens          | `lit`, `@material/web` |
| `@crtr/pwa`        | The offline-first citizen & agency application    | `@crtr/sdk`, `@crtr/ui`|
| `@crtr/website`    | The marketing / legislative pitch site            | `@crtr/ui`             |

### CI Pipeline (GitHub Actions)

1. Spin up an ephemeral **AlgoKit LocalNet** (Docker-based Algorand sandbox)
2. Compile TealScript contracts to AVM bytecode
3. Generate the TypeScript ABI client from compiled artifacts
4. Run `vitest` contract suites against LocalNet
5. Build the Vite/Lit frontend applications
6. Deploy static assets to **GitHub Pages** (with 404.html SPA fallback)

### Dependency Resolution

- All cross-package dependencies use the `workspace:*` protocol
- Turborepo's task graph ensures `@crtr/contracts` builds before `@crtr/sdk`,
  and `@crtr/sdk` builds before `@crtr/pwa`

## AI Engineering Constraints

- **REQUIRED:** All package cross-dependencies must use `workspace:*` protocol.
- **FORBIDDEN:** Do not bypass the Turborepo cache or dependency graph.
- **FORBIDDEN:** Do not introduce package-level build configurations that conflict
  with the shared `tsconfig.base.json`.

## Consequences

### Positive
- A single `pnpm install` bootstraps the entire development environment
- Type safety is enforced across the contract → SDK → UI boundary
- Turborepo's incremental caching dramatically speeds up CI

### Negative
- Initial setup complexity is higher than a single-package repo
- All contributors must use pnpm (not npm or yarn)
