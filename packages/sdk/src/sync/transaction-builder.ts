import type { CrtrRegistryClient } from './CrtrRegistryClient.js';

/**
 * Drafts the transaction composer required to attach a sponsorship to an existing mission.
 * @param client The instantiated CrtrRegistryClient mapped to the active blockchain node
 * @param missionId The Open311 / Schema.org Box name representing the mission
 * @param sponsorType 0 = Default Sponsor, 1 = Matching Sponsor, 2 = State Grant
 * @param totalHoursAllocated The maximum number of civic hours explicitly funded by this budget
 * @returns An AppCall composer capable of constructing the byte payload
 */
export function draftAttachSponsorship(
  client: CrtrRegistryClient,
  missionId: string,
  sponsorType: number,
  totalHoursAllocated: number | bigint
) {
  // Return the constructed ARC-56 / AlgoKit method call parameters mapping to the ABI
  return client.newGroup().attachSponsorship({
    args: {
        missionId,
        sponsorType,
        totalHoursAllocated
    }
  });
}
