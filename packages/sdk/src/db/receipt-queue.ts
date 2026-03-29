import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { OfflineLaborReceipt } from '../schemas/mission-metadata.js';

export interface CrtrReceiptSchema extends DBSchema {
  'offline-receipts': {
    value: OfflineLaborReceipt;
    key: number; // Auto-increment key
  };
}

const DB_NAME = 'crtr-offline-receipts';
const DB_VERSION = 1;

class IndexedDBReceiptQueue {
  private dbPromise: Promise<IDBPDatabase<CrtrReceiptSchema>>;

  constructor() {
    this.dbPromise = this.initDB();
  }

  private async initDB() {
    return openDB<CrtrReceiptSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('offline-receipts')) {
          db.createObjectStore('offline-receipts', { autoIncrement: true });
        }
      },
    });
  }

  /**
   * Enqueues an offline receipt.
   * Stores the raw JSON payload and the signature bytes.
   */
  public async enqueue(receipt: OfflineLaborReceipt): Promise<void> {
    const db = await this.dbPromise;
    await db.put('offline-receipts', receipt);
    console.log(`[IndexedDB] Enqueued offline receipt for mission: ${receipt.payload.missionId}`);
  }

  /**
   * Removes and returns all pending receipts from the queue.
   * Useful when returning to a connectivity zone or clearing caches.
   */
  public async dequeueAll(): Promise<OfflineLaborReceipt[]> {
    const db = await this.dbPromise;
    
    const tx = db.transaction('offline-receipts', 'readwrite');
    const store = tx.objectStore('offline-receipts');
    
    // Read all values before clearing
    const receipts = await store.getAll();
    
    // Clear them immediately to prevent double submissions or stale queue
    await store.clear();
    await tx.done;

    return receipts;
  }

  /**
   * Safely checks the current count of queued receipts.
   */
  public async getCount(): Promise<number> {
    const db = await this.dbPromise;
    return db.count('offline-receipts');
  }
}

export const ReceiptQueue = new IndexedDBReceiptQueue();
