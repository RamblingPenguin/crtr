import { Contract } from '@algorandfoundation/tealscript';
import type { MissionRecord, SponsorshipRecord, Organization, OrgMember } from './types.js';

// TEALScript global declarations for typechecking without the compiler running directly
declare function ed25519verify(payload: any, signature: any, pubKey: any): boolean;
declare const globals: { latestTimestamp: uint64 };

export class CrtrRegistry extends Contract {
  // Global Roles
  rootAuthority = GlobalStateKey<Address>();
  auditor = GlobalStateKey<Address>();

  // Box Maps (Decentralized state tables)
  organizations = BoxMap<string, Organization>({ prefix: 'orgs' });
  orgMembers = BoxMap<bytes, OrgMember>({ prefix: 'omem' }); // Compound Key: userAddress + orgId
  authorizedSessions = BoxMap<Address, string>({ prefix: 'as' });

  // Decoupled Work/Funding Tables
  activeMissions = BoxMap<string, MissionRecord>({ prefix: 'am' });
  missionSponsors = BoxMap<bytes, SponsorshipRecord>({ prefix: 'ms' });

  // Replay Protection
  claimedReceipts = BoxMap<bytes, boolean>({ prefix: 'cr' });

  /**
   * Initializes the contract by setting the core governance keys.
   */
  createApplication(auditor: Address): void {
    this.rootAuthority.value = this.txn.sender;
    this.auditor.value = auditor;
  }

  /**
   * Approves an organization to publish missions and issue session keys.
   */
  registerOrganization(orgId: string, orgType: uint8, initialOwner: Address): void {
    assert(this.txn.sender === this.rootAuthority.value, "Only Root Authority can register organizations");
    assert(!this.organizations(orgId).exists, "Organization ID already exists");
    
    this.organizations(orgId).value = {
      orgType: orgType,
      isActive: true
    };
    
    this.orgMembers(concat(initialOwner, orgId as bytes)).value = {
      roleLevel: 1 as uint8 // Owner
    };
  }

  /**
   * Revokes an organization's privileges.
   */
  deactivateOrganization(orgId: string): void {
    assert(this.txn.sender === this.rootAuthority.value, "Only Root Authority can deactivate organizations");
    assert(this.organizations(orgId).exists, "Organization does not exist");
    
    const org = this.organizations(orgId).value;
    org.isActive = false;
    this.organizations(orgId).value = org;
  }

  /**
   * Delegate management
   */
  addOrgMember(orgId: string, newMemberAddress: Address, roleLevel: uint8): void {
    assert(this.organizations(orgId).exists, "Organization must exist");
    const senderKey = concat(this.txn.sender, orgId as bytes);
    assert(this.orgMembers(senderKey).exists, "Sender is not an organization member");
    assert(this.orgMembers(senderKey).value.roleLevel === 1, "Only Owners can add members");

    this.orgMembers(concat(newMemberAddress, orgId as bytes)).value = {
      roleLevel: roleLevel
    };
  }

  removeOrgMember(orgId: string, memberAddress: Address): void {
    const senderKey = concat(this.txn.sender, orgId as bytes);
    assert(this.orgMembers(senderKey).exists, "Sender is not an organization member");
    assert(this.orgMembers(senderKey).value.roleLevel === 1, "Only Owners can remove members");

    this.orgMembers(concat(memberAddress, orgId as bytes)).delete();
  }

  /**
   * An authorized agency delegates a temporary signing key to a Ranger's device.
   */
  authorizeSessionKey(orgId: string, sessionKey: Address): void {
    assert(this.organizations(orgId).exists, "Organization does not exist");
    assert(this.organizations(orgId).value.isActive === true, "Organization is inactive");
    
    const senderKey = concat(this.txn.sender, orgId as bytes);
    assert(this.orgMembers(senderKey).exists, "Only organization members can authorize sessions");

    this.authorizedSessions(sessionKey).value = orgId;
  }

  /**
   * 1. The Agency creates the mission. Instantly active (decoupled from funding).
   */
  createMission(orgId: string, missionId: string, expirationTimestamp: uint64, ipfsPointer: string): void {
    assert(this.organizations(orgId).exists, "Organization does not exist");
    assert(this.organizations(orgId).value.isActive === true, "Organization is currently inactive");
    
    const senderKey = concat(this.txn.sender, orgId as bytes);
    assert(this.orgMembers(senderKey).exists, "Sender is not a member of this organization");
    assert(!this.activeMissions(missionId).exists, "Mission ID already exists");

    this.activeMissions(missionId).value = {
      orgId: orgId,
      status: 1 as uint8, // Instantly Active
      expirationTimestamp: expirationTimestamp,
      ipfsPointer: ipfsPointer
    };
  }

  /**
   * Closes a mission, preventing further labor claims for this specific work event.
   */
  closeMission(missionId: string): void {
    assert(this.activeMissions(missionId).exists, "Mission does not exist");
    const record = this.activeMissions(missionId).value;
    assert(record.status === 1, "Mission is not active");

    const senderKey = concat(this.txn.sender, record.orgId as bytes);
    assert(this.orgMembers(senderKey).exists, "Only organization members can close missions");

    record.status = 2 as uint8; // 2 = Closed
    this.activeMissions(missionId).value = record;
  }

  /**
   * 2. ANY authorized funding entity can attach a sponsorship to an existing mission.
   */
  attachSponsorship(missionId: string, sponsorType: uint8, totalHoursAllocated: uint64): void {
    assert(this.activeMissions(missionId).exists, "Cannot sponsor a non-existent mission");
    
    const sponsorKey = concat(missionId as bytes, this.txn.sender);
    this.missionSponsors(sponsorKey).value = {
      sponsorType: sponsorType,
      totalHoursAllocated: totalHoursAllocated,
      hoursConsumed: 0 as uint64
    };
  }

  /**
   * The Citizen submits the Ranger's offline signature to claim a specific sponsor's allocation.
   */
  claimSponsorReward(
    missionId: string,
    hours: uint64,
    timestamp: uint64,
    agencySessionPubKey: Address, // The Ranger's temporary device key
    signature: bytes<64>,         // The Ed25519 signature generated across offline interaction
    sponsorToClaim: Address       // The specific funding bucket to draw from
  ): void {
    // 1. Session key check
    assert(this.authorizedSessions(agencySessionPubKey).exists, "Session key is not authorized");
    const orgId = this.authorizedSessions(agencySessionPubKey).value;
    assert(this.organizations(orgId).value.isActive === true, "Session key belongs to inactive organization");

    // "assert the sender is at least a Member of the associated orgId"
    const senderKey = concat(this.txn.sender, orgId as bytes);
    assert(this.orgMembers(senderKey).exists, "Sender is not a member of the associated organization");

    // 2. Mission status check
    assert(this.activeMissions(missionId).exists, "Mission does not exist");
    const mRecord = this.activeMissions(missionId).value;
    assert(mRecord.orgId === orgId, "Session key organization does not match mission organization");
    assert(mRecord.status === 1, "Mission is not active");
    assert(mRecord.expirationTimestamp === (0 as uint64) || globals.latestTimestamp <= mRecord.expirationTimestamp, "Mission has expired");

    // 3. Verify the Fact (Offline cryptoeconomic proof)
    const payload = concat(concat(concat(missionId as bytes, this.txn.sender), itob(hours)), itob(timestamp));
    
    // Using ed25519verify (as requested in the transcript) - verifies signed payload
    assert(ed25519verify(payload, signature, agencySessionPubKey), "Invalid Cryptographic Receipt");

    // 4. Replay Protection
    const signatureHash = sha256(signature);
    const replayKey = concat(signatureHash, sponsorToClaim);
    assert(!this.claimedReceipts(replayKey).exists, "Receipt already claimed for this sponsor");

    // 5. Settlement Logic
    const sponsorKey = concat(missionId as bytes, sponsorToClaim);
    assert(this.missionSponsors(sponsorKey).exists, "Sponsor did not back this mission");
    
    const sponsorRecord = this.missionSponsors(sponsorKey).value;
    
    assert(
      sponsorRecord.hoursConsumed + hours <= sponsorRecord.totalHoursAllocated, 
      "Sponsor allocation depleted"
    );

    // Commit changes
    sponsorRecord.hoursConsumed = sponsorRecord.hoursConsumed + hours;
    this.missionSponsors(sponsorKey).value = sponsorRecord;
    this.claimedReceipts(replayKey).value = true;
  }

  /**
   * Irreversible protocol handoff to a new governing body.
   */
  transferRootAuthority(newAuthority: Address): void {
    assert(this.txn.sender === this.rootAuthority.value, "Only Root Authority can transfer delegation");
    this.rootAuthority.value = newAuthority;
  }
}
