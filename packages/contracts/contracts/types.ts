// contracts/types.ts
export type MissionRecord = {
  orgId: string;               // Organization that created the mission
  status: uint8;               // 1 = Active, 2 = Closed
  expirationTimestamp: uint64; // Unix timestamp, 0 means no expiration
  ipfsPointer: string;         // IPFS CID or gateway URI
};

export type SponsorshipRecord = {
  sponsorType: uint8;          // 0=StateTaxCredit, 1=CorporateMatch, 2=LocalBounty
  totalHoursAllocated: uint64; // Max hours this sponsor is willing to fund
  hoursConsumed: uint64;       // Running tally of matched allocations
};

export type Organization = {
  orgType: uint8; // 0=ProgramAdmin, 1=Agency, 2=Employer
  isActive: boolean;
};

export type OrgMember = {
  roleLevel: uint8; // 0=Owner/Admin, 1=Member/Ranger
};
