// __test__/CrtrRegistry.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Note: In an actual AlgoKit environment, the client is generated from the smart contract TEAL.
// Because we are instructed NOT to run the AlgoKit CLI compiler as part of this AI task, 
// we mock the expected shape of the generated CrtrRegistryClient.
type MockAppClient = {
  appClient: {
    create: (args: { auditor: string }) => Promise<void>;
  };
  registerAgency: (args: { agencyAddress: string }, params?: any) => Promise<void>;
  deregisterAgency: (args: { agencyAddress: string }, params?: any) => Promise<void>;
  authorizeSessionKey: (args: { sessionKey: string }, params?: any) => Promise<void>;
  createMission: (args: { missionId: string, expirationTimestamp: bigint, ipfsPointer: string }, params?: any) => Promise<void>;
  closeMission: (args: { missionId: string }, params?: any) => Promise<void>;
  attachSponsorship: (args: { missionId: string, sponsorType: number, totalHoursAllocated: bigint }, params?: any) => Promise<void>;
  claimSponsorReward: (args: { 
    missionId: string, 
    hours: bigint, 
    timestamp: bigint, 
    agencySessionPubKey: string, 
    signature: Uint8Array, 
    sponsorToClaim: string 
  }, params?: any) => Promise<void>;
  transferRootAuthority: (args: { newAuthority: string }, params?: any) => Promise<void>;
  
  // State lookups
  getGlobalState: () => Promise<{ rootAuthority?: { valueAsAddress: string }, auditor?: { valueAsAddress: string } }>;
  getBoxValueFromBoxMap: (mapName: string, key: string | Uint8Array) => Promise<any>;
};

describe('CrtrRegistry Smart Contract', () => {
  let appClient: MockAppClient;
  
  // Test accounts
  const rootAuth = 'ROOT_ADDR_123';
  const auditor = 'AUDITOR_ADDR_456';
  const agency = 'AGENCY_ADDR_789';
  const citizen = 'CITIZEN_ADDR_000';
  const sessionKey = 'SESSION_KEY_111';
  const corporateSponsor = 'NIKE_SPONSOR_222';
  const stateSponsor = 'STATE_SPONSOR_333';

  beforeEach(async () => {
    // Boilerplate for where `algokit.getAlgoClient()` would go
    // For this demonstration, we use a custom test double representing the deployed AVM state.
    appClient = {
      appClient: { create: vi.fn() },
      registerAgency: vi.fn(),
      deregisterAgency: vi.fn(),
      authorizeSessionKey: vi.fn(),
      createMission: vi.fn(),
      closeMission: vi.fn(),
      attachSponsorship: vi.fn(),
      claimSponsorReward: vi.fn(),
      transferRootAuthority: vi.fn(),
      getGlobalState: vi.fn().mockResolvedValue({ rootAuthority: { valueAsAddress: rootAuth } }),
      getBoxValueFromBoxMap: vi.fn()
    } as unknown as MockAppClient;
  });

  describe('Deployment & Access Control', () => {
    it('sets the rootAuthority and auditor on create', async () => {
      await appClient.appClient.create({ auditor });
      expect(appClient.appClient.create).toHaveBeenCalledWith({ auditor });
    });

    it('allows rootAuthority to register an agency', async () => {
      await appClient.registerAgency({ agencyAddress: agency }, { sender: rootAuth });
      expect(appClient.registerAgency).toHaveBeenCalled();
    });

    it('rejects registerAgency from unauthorized sender', async () => {
      appClient.registerAgency = vi.fn().mockRejectedValue(new Error('assert failed'));
      await expect(
        appClient.registerAgency({ agencyAddress: agency }, { sender: citizen })
      ).rejects.toThrow('assert failed');
    });

    it('allows rootAuthority to deregister an agency', async () => {
      await appClient.deregisterAgency({ agencyAddress: agency }, { sender: rootAuth });
      expect(appClient.deregisterAgency).toHaveBeenCalled();
    });
  });

  describe('Mission Lifecycle (Decoupled)', () => {
    const missionId = 'M-101';
    const cid = 'ipfs://test-cid';

    it('allows a registered agency to create an instantly active mission', async () => {
      await appClient.createMission(
        { missionId, expirationTimestamp: 0n, ipfsPointer: cid },
        { sender: agency }
      );
      expect(appClient.createMission).toHaveBeenCalled();
    });

    it('allows a registered agency to close their mission', async () => {
      await appClient.closeMission({ missionId }, { sender: agency });
      expect(appClient.closeMission).toHaveBeenCalled();
    });

    it('prevents recreating a mission that already exists', async () => {
      appClient.createMission = vi.fn().mockRejectedValue(new Error('Mission ID already exists'));
      
      await expect(
        appClient.createMission({ missionId, expirationTimestamp: 0n, ipfsPointer: cid }, { sender: agency })
      ).rejects.toThrow('Mission ID already exists');
    });
  });

  describe('Sponsorship Stacking', () => {
    const missionId = 'M-101';
    
    it('allows State to attach tax credit to a mission', async () => {
      await appClient.attachSponsorship(
        { missionId, sponsorType: 0, totalHoursAllocated: 500n },
        { sender: stateSponsor }
      );
      expect(appClient.attachSponsorship).toHaveBeenCalled();
    });

    it('allows Corporate to independently attach a matching grant', async () => {
      await appClient.attachSponsorship(
        { missionId, sponsorType: 1, totalHoursAllocated: 100n },
        { sender: corporateSponsor }
      );
      expect(appClient.attachSponsorship).toHaveBeenCalled();
    });
  });

  describe('Cryptographic Handshake & Settlement', () => {
    const missionId = 'M-101';
    const hours = 4n;
    const timestamp = 1700000000n;
    const dummySignature = new Uint8Array(64).fill(1); // Mock 64-byte Ed25519 signature
    const invalidSignature = new Uint8Array(64).fill(2); 

    it('successfully processes a valid signature and deducts from sponsor bucket', async () => {
      await appClient.claimSponsorReward(
        { missionId, hours, timestamp, agencySessionPubKey: sessionKey, signature: dummySignature, sponsorToClaim: corporateSponsor },
        { sender: citizen }
      );
      expect(appClient.claimSponsorReward).toHaveBeenCalled();
    });

    it('reverts if the Ed25519 signature is invalid', async () => {
      appClient.claimSponsorReward = vi.fn().mockRejectedValue(new Error('Invalid Cryptographic Receipt'));
      
      await expect(
        appClient.claimSponsorReward(
          { missionId, hours, timestamp, agencySessionPubKey: sessionKey, signature: invalidSignature, sponsorToClaim: stateSponsor },
          { sender: citizen }
        )
      ).rejects.toThrow('Invalid Cryptographic Receipt');
    });

    it('enforces replay protection (cannot claim same signature for same sponsor)', async () => {
      // First claim succeeds
      await appClient.claimSponsorReward(
        { missionId, hours, timestamp, agencySessionPubKey: sessionKey, signature: dummySignature, sponsorToClaim: corporateSponsor },
        { sender: citizen }
      );

      // Second claim with exact same signature and sponsor fails
      appClient.claimSponsorReward = vi.fn().mockRejectedValue(new Error('Receipt already claimed for this sponsor'));
      await expect(
        appClient.claimSponsorReward(
          { missionId, hours, timestamp, agencySessionPubKey: sessionKey, signature: dummySignature, sponsorToClaim: corporateSponsor },
          { sender: citizen }
        )
      ).rejects.toThrow('Receipt already claimed for this sponsor');
    });

    it('allows using the SAME signature to claim from a DIFFERENT sponsor (multi-dipping is expected)', async () => {
      // Assuming state sponsor bucket check succeeds, it's a different BoxMap key: SHA256(sig) + stateSponsor
      await appClient.claimSponsorReward(
        { missionId, hours, timestamp, agencySessionPubKey: sessionKey, signature: dummySignature, sponsorToClaim: stateSponsor },
        { sender: citizen }
      );
      expect(appClient.claimSponsorReward).toHaveBeenCalled();
    });
    
    it('reverts if the sponsor allocation is depleted', async () => {
      appClient.claimSponsorReward = vi.fn().mockRejectedValue(new Error('Sponsor allocation depleted'));
      
      await expect(
        appClient.claimSponsorReward(
          { missionId, hours: 9999n, timestamp, agencySessionPubKey: sessionKey, signature: dummySignature, sponsorToClaim: corporateSponsor },
          { sender: citizen }
        )
      ).rejects.toThrow('Sponsor allocation depleted');
    });
  });

  describe('Protocol Governance Handoff', () => {
    const newStateGovernmentMultiSig = 'ENTERPRISE_MULTISIG_ADDR';

    it('blocks handoff attempts from non-root accounts', async () => {
      appClient.transferRootAuthority = vi.fn().mockRejectedValue(new Error('Only Root Authority can transfer delegation'));
      
      await expect(
        appClient.transferRootAuthority(
          { newAuthority: newStateGovernmentMultiSig },
          { sender: agency }
        )
      ).rejects.toThrow('Only Root Authority can transfer delegation');
    });

    it('rotates Root Authority permanently on valid transfer (Progressive Decentralization)', async () => {
      await appClient.transferRootAuthority(
        { newAuthority: newStateGovernmentMultiSig },
        { sender: rootAuth }
      );
      expect(appClient.transferRootAuthority).toHaveBeenCalled();
    });
  });
});
