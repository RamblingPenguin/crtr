/**
 * @crtr/sdk
 * 
 * Master barrel export for the CRTR SDK components.
 * AGPL-3.0-only
 */

// Auth
export { createVolunteerWallet, authenticateVolunteer } from './auth/passkey-wallet.js';
export { RoleService, type UserRoles, type RoleAffiliation } from './auth/role-service.js';

// Database Wrappers
export { MissionStore, type CrtrDBSchema } from './db/mission-store.js';
export { ReceiptQueue, type CrtrReceiptSchema } from './db/receipt-queue.js';

// Schemas
export type { 
  MissionMetadataPayload, 
  OfflineLaborReceipt, 
  ExpectedReward 
} from './schemas/mission-metadata.js';
export { buildMissionPayload, type RawMissionDraft } from './schemas/mission-serializer.js';

// Sync Service
export { AlgorandSyncService, type HydratedMission } from './sync/algorand-sync-service.js';
export * from './sync/CrtrRegistryClient.js';

// Transactions
export * from './auth/transaction-builder.js';
export * from './sync/transaction-builder.js';
