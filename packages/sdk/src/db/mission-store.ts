import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { HydratedMission } from '../sync/algorand-sync-service.js';

// Define the strict schema for TypeScript autocompletion and type safety
export interface CrtrDBSchema extends DBSchema {
  missions: {
    key: string; // The Mission ID (e.g., 'M-101')
    value: HydratedMission;
    // We create indexes to quickly filter data without loading the entire DB into memory
    indexes: {
      'by-status': number;
      'by-agency': string;
    };
  };
}

const DB_NAME = 'crtr-local-ledger';
const DB_VERSION = 1;

class IndexedDBMissionStore {
  private dbPromise: Promise<IDBPDatabase<CrtrDBSchema>>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  /**
   * Initializes the database and runs migrations if the version changes.
   */
  private async initDB() {
    return openDB<CrtrDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // If this is the first time the app is opened on this device, build the store
        if (!db.objectStoreNames.contains('missions')) {
          const store = db.createObjectStore('missions', { keyPath: 'id' });
          
          // Index by status (so we can quickly drop closed/expired missions)
          store.createIndex('by-status', 'status');
          
          // Index by agency (e.g., PBOT vs Parks & Rec) by reaching into the nested IPFS payload
          // Note: IndexedDB can index nested properties!
          store.createIndex('by-agency', 'ipfsMetadata.open311.agency_responsible');
        }
      },
      blocked() {
        console.warn('CRTR DB upgrade blocked by another open tab.');
      },
      blocking() {
        console.warn('CRTR DB is blocking a newer version from opening. Please reload.');
      }
    });
  }

  /**
   * Bulk UPSERT: Takes the array from the Algorand Sync Service and writes it efficiently.
   */
  public async putAll(missions: HydratedMission[]): Promise<void> {
    const db = await this.dbPromise;
    
    // We use a 'readwrite' transaction. If one write fails, the transaction rolls back,
    // preventing a corrupted local state.
    const tx = db.transaction('missions', 'readwrite');
    const store = tx.objectStore('missions');

    // Execute all puts concurrently within the transaction
    await Promise.all([
      ...missions.map(mission => store.put(mission)),
      tx.done // This promise resolves when the entire transaction commits successfully
    ]);
    
    console.log(`[IndexedDB] Successfully cached ${missions.length} missions.`);
  }

  /**
   * Retrieves all active missions for the Turf.js geospatial filter.
   */
  public async getAllActive(): Promise<HydratedMission[]> {
    const db = await this.dbPromise;
    const store = db.transaction('missions', 'readonly').objectStore('missions');
    
    // Use the index to only pull missions with status = 2 (Active)
    const index = store.index('by-status');
    return index.getAll(2);
  }

  /**
   * Retrieves a single mission by ID (for the Mission Detail Page).
   */
  public async getById(id: string): Promise<HydratedMission | undefined> {
    const db = await this.dbPromise;
    return db.get('missions', id);
  }

  /**
   * Clears the entire store (useful for a hard reset/logout).
   */
  public async clearAll(): Promise<void> {
    const db = await this.dbPromise;
    await db.clear('missions');
  }
}

// Export a singleton instance for use across the Lit components
export const MissionStore = new IndexedDBMissionStore();
