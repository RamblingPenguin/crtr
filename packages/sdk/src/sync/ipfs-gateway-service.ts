import { MissionMetadataPayload } from '../schemas/mission-metadata.js';

const GATEWAYS = [
  'https://cloudflare-ipfs.com/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://dweb.link/ipfs/'
];

export class IpfsGatewayService {
  /**
   * Fetches JSON-LD metadata from a content address via an aggressive parallel public race.
   * Immediately aborts slower connections to preserve constrained device bandwidth.
   * @param cid The IPFS Content Identifier (e.g. "ipfs://Qm...")
   * @returns Raw Javascript Object mapping to MissionMetadataPayload
   */
  public async fetchJson(cid: string): Promise<any> {
    const hash = cid.replace('ipfs://', '');
    const globalTimeout = AbortSignal.timeout(6000);
    const controllers = GATEWAYS.map(() => new AbortController());

    // Link global timeout explicitly to intercept the underlying controllers
    const onGlobalTimeout = () => controllers.forEach(c => c.abort('Global 6000ms timeout exceeded'));
    globalTimeout.addEventListener('abort', onGlobalTimeout);

    try {
      const promises = GATEWAYS.map(async (gateway, index) => {
        const url = `${gateway}${hash}`;
        const controller = controllers[index];
        
        const response = await fetch(url, { signal: controller.signal });
        
        if (!response.ok) {
          throw new Error(`[IPFS Gateway] ${gateway} returned ${response.status}`);
        }
        
        const data = await response.json();
        
        // This promise just won the race! Kill all other pending connections.
        controllers.forEach((c, i) => {
          if (i !== index) c.abort('Bandwidth optimized: Another gateway won the race.');
        });
        
        return data;
      });

      // Promise.any resolves as soon as the FASTEST gateway successfully streams the JSON.
      // If all of them fail (e.g. network down), an AggregateError is thrown out to the synced caller.
      return await Promise.any(promises);

    } finally {
      globalTimeout.removeEventListener('abort', onGlobalTimeout);
    }
  }

  /**
   * STUB: Simulates an Agency creating a new mission and Pinning it to a dedicated node (Pinata).
   * Generates FormData mapped against the Schema.org / Open311 specs.
   * @param payload The defined Civic metadata payload
   */
  public async uploadMissionDefinition(payload: MissionMetadataPayload): Promise<string> {
    console.log('[IPFS] Assembling POST FormData buffer for JSON-LD...', payload);
    
    // Simulate deterministic network delay representing IPFS pin negotiation
    await new Promise(resolve => setTimeout(resolve, 850));
    
    return 'ipfs://QmPlaceholderCitizenTechMockHash123456789';
  }
}
