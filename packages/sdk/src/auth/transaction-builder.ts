import algosdk from 'algosdk';
import nacl from 'tweetnacl';
import type { CrtrRegistryClient } from '../sync/CrtrRegistryClient.js';

/**
 * Builds the exact byte payload expected by the CRTR TealScript contract.
 * @param missionId The Open311 / Schema.org Box name for the active mission
 * @param citizenAddress The Algorand address of the person claiming the reward
 * @param hours Total hours completed
 * @param timestamp Unix timestamp of the offline interaction
 * @returns 
 */
export function buildOfflineReceiptPayload(
  missionId: string,
  citizenAddress: string,
  hours: number | bigint,
  timestamp: number | bigint
): Uint8Array {
  // We need to exactly match this TealScript concatenation:
  // concat(concat(concat(missionId as bytes, this.txn.sender), itob(hours)), itob(timestamp))
  const missionIdBytes = new TextEncoder().encode(missionId);
  const citizenAddressBytes = algosdk.decodeAddress(citizenAddress).publicKey;
  const hoursBytes = algosdk.encodeUint64(hours);
  const timestampBytes = algosdk.encodeUint64(timestamp);

  const payload = new Uint8Array(
    missionIdBytes.length +
    citizenAddressBytes.length +
    hoursBytes.length +
    timestampBytes.length
  );

  let offset = 0;
  payload.set(missionIdBytes, offset);
  offset += missionIdBytes.length;
  
  payload.set(citizenAddressBytes, offset);
  offset += citizenAddressBytes.length;
  
  payload.set(hoursBytes, offset);
  offset += hoursBytes.length;
  
  payload.set(timestampBytes, offset);

  return payload;
}

/**
 * Signs the offline receipt payout using an Agency's Authorized Session private key.
 * @param payload The raw byte payload
 * @param secretKey The 64-byte Ed25519 secret key
 * @returns A 64-byte signature array
 */
export function signOfflineReceipt(payload: Uint8Array, secretKey: Uint8Array): Uint8Array {
  return nacl.sign.detached(payload, secretKey);
}

/**
 * Drafts the transaction composer required to submit the settlement logic on-chain later.
 */
export function draftSponsorClaim(
  client: CrtrRegistryClient,
  missionId: string,
  hours: number,
  timestamp: number,
  agencySessionPubKey: string,
  signature: Uint8Array,
  sponsorToClaim: string
) {
  return client.newGroup().claimSponsorReward({
    args: {
        missionId,
        hours,
        timestamp,
        agencySessionPubKey,
        signature,
        sponsorToClaim
    }
  });
}

/**
 * Drafts the transaction composer required to create a new native mission inside the CRTR protocol.
 */
export function draftCreateMission(
  client: CrtrRegistryClient,
  orgId: string,
  missionId: string,
  expirationTimestamp: number | bigint,
  ipfsPointer: string
) {
  return client.newGroup().createMission({
    args: {
        orgId,
        missionId,
        expirationTimestamp,
        ipfsPointer
    }
  });
}
