# ADR-0002: Offline Cryptographic Receipts (Two-Way Handshake)

## Status

Accepted

## Context

CRTR requires field verification (Park Rangers scanning Volunteer Passkeys) in deep
wilderness areas (e.g., the Oregon Cascades, Tillamook State Forest) where 5G/LTE
cell service is entirely unavailable. Standard blockchain transactions require a
real-time connection to the Algorand network to validate the `FirstValid` and
`LastValid` round windows. Transactions expire after approximately 55 minutes.

Relying on real-time network access will result in **lost labor records** if a device
fails or loses connectivity before returning to a coverage area.

## Decision

Implement a **Two-Way Offline Cryptographic Handshake** using Ed25519 signatures
natively verified by the Algorand Smart Contract.

### The Handshake Flow

1. The Agency device (Ranger) stores a temporary `SessionKey` locally via IndexedDB.
2. Upon scanning a volunteer, the Agency device generates a JSON payload containing
   the `missionId`, `citizenAddress`, `hours`, and a `timestamp`.
3. The Agency device signs this payload with its local `SessionKey` and generates a
   "Receipt QR Code."
4. The Citizen scans this receipt, storing the signed payload in their own IndexedDB.
5. When connectivity is restored, either party can submit the signed payload to the
   Smart Contract. The TealScript contract verifies the Ed25519 signature on-chain.

### Replay Protection

The Smart Contract maintains a `BoxMap<bytes, boolean>` of `claimedReceipts` keyed
by the `SHA256(signature)`. Once a receipt is processed, the hash is permanently
recorded, preventing any double-spend or replay attack.

## AI Engineering Constraints

- **FORBIDDEN:** Do not use `localStorage`. Use `IndexedDB` via the `idb` wrapper
  for all offline queueing (handles larger payloads without blocking the main thread).
- **FORBIDDEN:** Do not queue raw Algorand transaction objects offline. They contain
  round-window fields that expire. Queue the **raw JSON payload** and **signature bytes**.
- **REQUIRED:** Construct and sign actual Algorand transactions only when connectivity
  is restored and the payload is being submitted to the contract.
- **REQUIRED:** The TealScript contract must enforce replay protection via the
  `claimedReceipts` BoxMap.

## Consequences

### Positive
- Zero single points of failure — the citizen retains cryptographic proof of their
  labor even if the state's equipment is destroyed or lost in the field
- Works in environments with zero network coverage

### Negative
- Increases UX complexity slightly on the field site (requires a mutual QR scan
  instead of a single scan)
- Delayed settlement — hours are not reflected on the ledger until a device reconnects
