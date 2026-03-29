import algosdk from 'algosdk';
import { IpfsGatewayService } from './ipfs-gateway-service.js';

// Public, free-tier indexer provided by AlgoNode (No API key required for basic rate limits)
const INDEXER_SERVER = 'https://mainnet-idx.algonode.cloud';
const INDEXER_PORT = 443;
const INDEXER_TOKEN = '';

// The App ID of the deployed CRTR TealScript contract
const CRTR_APP_ID = 123456789; 

// ABI Types for decoding the Box Storage binary data
// Matches: { status: uint8, expiration: uint64, cid: string }
const missionTupleType = algosdk.ABIType.from('(uint8,uint64,string)');

export interface HydratedMission {
  id: string;
  status: number;
  expirationTimestamp: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ipfsMetadata: any; // The Open311 JSON-LD payload schema
}

export class AlgorandSyncService {
  // In v3, the indexer class might be exported as IndexerClient instead of Indexer on the root namespace
  // depending on import styles. algosdk.Indexer usually works as an alias.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private indexerClient: any; 
  private ipfsGateway = new IpfsGatewayService();

  constructor() {
    this.indexerClient = new algosdk.Indexer(INDEXER_TOKEN, INDEXER_SERVER, INDEXER_PORT);
  }

  /**
   * Fetches all active mission boxes and hydrates them with IPFS data.
   */
  public async syncActiveMissions(): Promise<HydratedMission[]> {
    const hydratedMissions: HydratedMission[] = [];
    
    try {
      // 1. Fetch all Box names for the CRTR App
      const boxResponse = await this.indexerClient.searchForApplicationBoxes(CRTR_APP_ID).do();
      
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const missionBoxNames = boxResponse.boxes.filter((box: any) => {
        const nameStr = new TextDecoder().decode(box.name);
        return nameStr.startsWith('am');
      });

      // 2. Fetch the Box Values (The binary state)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const boxValuePromises = missionBoxNames.map((box: any) => 
        this.indexerClient.lookupApplicationBoxByIDandName(CRTR_APP_ID, box.name).do()
      );
      
      const boxValues = await Promise.all(boxValuePromises);

      // 3. Decode the binary and fetch IPFS data
      for (let i = 0; i < boxValues.length; i++) {
        const boxName = new TextDecoder().decode(missionBoxNames[i].name);
        const rawBytes = boxValues[i].value;
        
        // Decode the ABI tuple back into standard JavaScript types
        const decoded = missionTupleType.decode(rawBytes) as any[];
        
        const missionId = boxName.substring(2); // Remove the 'am' prefix
        const status = Number(decoded[0]);
        const expirationTimestamp = Number(decoded[1]);
        const cid = String(decoded[2]);

        // Skip closed missions to save bandwidth
        if (status === 3) continue;

        // 4. Resolve the IPFS Metadata via Parallel Gateway Race
        let ipfsMetadata = null;
        try {
          ipfsMetadata = await this.ipfsGateway.fetchJson(cid);
        } catch (ipfsErr) {
          console.error(`[Sync] IPFS timeout or complete network failure for ${cid}`, ipfsErr);
          
          // Graceful Degradation: Yields a placeholder offline block preventing the UI from crashing
          ipfsMetadata = {
            "@context": "https://schema.org",
            "@type": "Event",
            "name": "Mission " + missionId,
            "description": "Retrieving offline...",
            "crtrType": "remote-task",
            "open311": {
              "service_request_id": missionId,
              "service_code": "OFFLINE_SYNC",
              "agency_responsible": "Offline Cache Pending"
            },
            "location": {
              "@type": "Place",
              "isRemote": true,
              "geofenceRadiusMeters": 0,
              "geo": {
                "@type": "GeoCoordinates",
                "lat": 0,
                "long": 0
              }
            }
          };
        }

        hydratedMissions.push({
          id: missionId,
          status,
          expirationTimestamp,
          ipfsMetadata
        });
      }

      return hydratedMissions;

    } catch (error) {
      console.error('[Sync] Fatal error syncing Algorand state:', error);
      throw error;
    }
  }

  /**
   * Fetches all cryptographically verified labor claims made by a specific Citizen.
   * Scans the indexer for \`claimSponsorReward\` app calls originating from their address.
   */
  public async fetchCitizenHistory(citizenAddress: string): Promise<{ lifetimeHours: number, rawTransactions: any[] }> {
    try {
      // Fetch all AppCall transactions to the CRTR contract from this citizen
      const txnsResponse = await this.indexerClient
        .searchForTransactions()
        .applicationID(CRTR_APP_ID)
        .address(citizenAddress)
        .addressRole('sender')
        .txType('appl')
        .do();

      const transactions = txnsResponse.transactions || [];
      
      // The 4-byte ABI selector for claimSponsorReward(string,uint64,uint64,address,byte[64],address)void
      const methodDef = algosdk.ABIMethod.fromSignature('claimSponsorReward(string,uint64,uint64,address,byte[64],address)void');
      const selectorBytes = methodDef.getSelector();
      // Browser-safe base64 encoding of the Unit8Array
      const selectorB64 = btoa(String.fromCharCode.apply(null, Array.from(selectorBytes)));

      let lifetimeHours = 0;
      const claimTxns = [];

      for (const tx of transactions) {
        // Must be a successful transaction
        if (tx['tx-type'] !== 'appl' || tx['application-transaction'] === undefined) continue;
        const appArgs = tx['application-transaction']['application-args'] || [];
        
        // Check if the first argument matches the method selector for claimSponsorReward
        if (appArgs.length >= 3 && appArgs[0] === selectorB64) {
          claimTxns.push(tx);
          
          // Decode the `hours` from the 2nd argument (index 2 because: [selector, missionId, hours, timestamp, ...])
          // Wait, the ABI method signature args: 
          // 0: missionId (string)
          // 1: hours (uint64)
          // 2: timestamp (uint64)
          // Therefore, the args mapped to application-args:
          // index 0: method selector
          // index 1: missionId (bytes)
          // index 2: hours (uint64)
          const hoursB64 = appArgs[2]; 
          const rawHoursBytes = Uint8Array.from(atob(hoursB64), c => c.charCodeAt(0));
          
          try {
            const decodedHours = algosdk.decodeUint64(rawHoursBytes, 'safe');
            lifetimeHours += Number(decodedHours);
          } catch (e) {
            console.error('[Sync] Error decoding hours in tx', tx.id, e);
          }
        }
      }

      return {
        lifetimeHours,
        rawTransactions: claimTxns
      };
    } catch (error) {
      console.error('[Sync] Failed to fetch citizen history:', error);
      return { lifetimeHours: 0, rawTransactions: [] };
    }
  }
}
