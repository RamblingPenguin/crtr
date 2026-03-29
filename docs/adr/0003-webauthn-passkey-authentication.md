# ADR-0003: WebAuthn Passkey Authentication

## Status

Accepted

## Context

Standard Web3 wallet onboarding (seed phrases, browser extension popups, gas token
purchases) has a near-100% bounce rate for average citizens. The CRTR protocol
targets non-technical users who will encounter the system in chaotic field conditions
(muddy trailheads, emergency cooling centers) often using a personal phone for
the first time with no prior app download.

Traditional password-based authentication introduces custodial liability — whoever
stores the password database becomes a high-value attack target and a single point
of failure.

## Decision

Use the browser's native **WebAuthn API** (FIDO2 Passkeys) with the **Pseudo-Random
Function (PRF) extension** to generate and manage the citizen's cryptographic keypair
locally on their device's hardware enclave (Apple Secure Enclave, Android Titan M,
Windows Hello TPM).

### The PRF Wallet Flow

1. A static, application-specific salt (`CRTR_SALT`) is passed to the WebAuthn `prf`
   extension during `navigator.credentials.create()`.
2. When the user successfully authenticates via biometrics (FaceID/TouchID), the
   hardware enclave combines its internal secret with the salt and outputs a
   **deterministic 32-byte seed**.
3. This seed is mapped directly to an Algorand Ed25519 keypair using `tweetnacl`'s
   `sign.keyPair.fromSeed()`.
4. The keypair exists only in volatile browser memory during the active session.
   It is garbage-collected immediately after transaction signing.
5. On subsequent visits, `navigator.credentials.get()` with the same salt reproduces
   the **identical** seed, allowing the user to reconstruct their wallet without any
   stored credentials.

### Legacy Device Fallback

For devices that do not support the `prf` extension (pre-iOS 17,
pre-Chrome 120), generate a standard random Algorand keypair, store it in IndexedDB
encrypted with a user-provided 4-digit PIN via `crypto.subtle`.

## AI Engineering Constraints

- **FORBIDDEN:** Never prompt the user for a password, seed phrase, or mnemonic.
- **FORBIDDEN:** Never store private keys in `localStorage`, cookies, or any
  persistent unencrypted store.
- **FORBIDDEN:** Never use MetaMask, WalletConnect, or any browser extension wallet.
- **REQUIRED:** Use standard Material 3 buttons to trigger the native biometric prompt.
- **REQUIRED:** The secret key must only exist in volatile memory during transaction
  signing, then be immediately released for garbage collection.

## Consequences

### Positive
- Zero-friction onboarding — a volunteer creates a secure Web3 wallet by looking
  at their phone
- Zero custodial liability — the protocol creator never has access to private keys
- Hardware-grade security via the device's secure enclave

### Negative
- PRF extension support is still maturing (requires Chrome 120+, Safari iOS 17+)
- Device loss means wallet loss unless cross-device Passkey sync is configured
  by the user (iCloud Keychain, Google Password Manager)
