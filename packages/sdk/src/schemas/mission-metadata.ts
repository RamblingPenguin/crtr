/**
 * Schema definitions for Mission Metadata and Offline Labor Receipts.
 * 
 * Compliant with Open311 GeoReport v2 and Schema.org JSON-LD.
 * Designed according to CRTR SDR-001/002 specifications.
 */

/**
 * OFF-CHAIN IPFS METADATA: Compliant with Open311 and Schema.org JSON-LD
 */
export interface MissionMetadataPayload {
  // 1. Schema.org Context (For SEO and Web Interoperability)
  "@context": "https://schema.org";
  "@type": "Event";
  
  // 2. Core Metadata
  name: string;
  description: string;
  
  // 3. Open311 Integration (Crucial for City adoption)
  open311?: {
    service_request_id: string; // Ties the CRTR labor to an existing city ticket natively
    service_code: string;       // e.g., "BRUSH_CLEARING", "GRAFFITI"
    agency_responsible: string;
    description?: string;       // Original Open311 text blob mapping
  };

  // 4. Mission Classification
  crtrType: 'scheduled-event' | 'continuous-drop-in' | 'adopt-a-spot' | 'remote-task';
  
  // 5. Schema.org Compliant Scheduling
  schedule: {
    startDate?: string; // ISO 8601 (For Scheduled Events)
    endDate?: string;   // ISO 8601
    scheduleTimezone: "America/Los_Angeles";
    // For drop-in or continuous tasks, standard RRULE string
    repeatFrequency?: string; 
    expectedDurationHours: number;
  };

  // 6. Schema.org Compliant Location
  location: {
    "@type": "Place";
    name?: string;
    address_string?: string; // Open311 GeoReport v2 standard field
    geo: {
      "@type": "GeoCoordinates";
      lat: number;   // Formatted strictly to Open311 vs schema.org "latitude"
      long: number;  // Formatted strictly to Open311 vs schema.org "longitude"
    };
    // CRTR specific validation
    geofenceRadiusMeters: number; 
    isRemote: boolean;
  };

  // 7. Operational Tags
  requirements: {
    minimumAge: number;
    gear: string[];
    hazardTags: string[];
  };
}

/**
 * OFFLINE QUEUE: Local Cryptographic Receipt
 * This is the exact byte-array structure the TealScript contract expects 
 * to unpack and verify.
 */
export interface OfflineLaborReceipt {
  // 1. The Raw Data Payload
  payload: {
    missionId: string;         // The specific MissionAllocationRecord
    citizenAddress: string;    // The Volunteer's WebAuthn PRF Public Key
    hoursLogged: number;       // e.g., 4
    timestamp: number;         // Shift completion time
  };
  
  // 2. The Cryptographic Proof
  // The Ed25519 signature of the packed payload, signed by the Ranger's Session Key
  agencySignature: Uint8Array; 
  
  // 3. Corporate Routing (Optional)
  // If the citizen is on Paid Corporate Leave, this dictates where the tax credit goes
  corporateEscrowAddress?: string; 
}

/**
 * Expected Reward (Sponsorship badge data)
 * Used to define rendering aspects in Lit components.
 */
export interface ExpectedReward {
  sponsorName: string;
  badgeUrl: string;
  estimatedCreditValue: number;
}
