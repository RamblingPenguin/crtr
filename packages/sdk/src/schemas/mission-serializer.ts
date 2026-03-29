import type { MissionMetadataPayload } from './mission-metadata.js';

export interface RawMissionDraft {
  title: string;
  description: string;
  lat: number;
  long: number;
  expectedDurationHours: number;
  isRemote: boolean;
  serviceCode: string; // e.g., 'BRUSH_CLEARING'
  agencyId: string;    // The internal Organization ID creating the mission
}

/**
 * Normalizes flat UI forms into the highly nested Schema.org JSON-LD compliant protocol block.
 */
export function buildMissionPayload(draft: RawMissionDraft): MissionMetadataPayload {
  // Generate a mock Open311 service_request_id natively
  const mockedTicketId = `REQ-${Date.now().toString(36).toUpperCase()}`;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: draft.title,
    description: draft.description,
    open311: {
      service_request_id: mockedTicketId,
      service_code: draft.serviceCode,
      agency_responsible: draft.agencyId,
      description: draft.description
    },
    crtrType: draft.isRemote ? 'remote-task' : 'continuous-drop-in',
    schedule: {
      scheduleTimezone: "America/Los_Angeles", // Defined strictly by local Oregon scope
      expectedDurationHours: draft.expectedDurationHours
    },
    location: {
      "@type": "Place",
      isRemote: draft.isRemote,
      address_string: draft.isRemote ? 'Virtual Access' : 'GPS Defined Bounds',
      geofenceRadiusMeters: draft.isRemote ? 0 : 500, // 500m default bounding
      geo: {
        "@type": "GeoCoordinates",
        lat: draft.lat,
        long: draft.long
      }
    },
    requirements: {
      minimumAge: 18,
      gear: ['Weather-appropriate clothing', 'Work Gloves'],
      hazardTags: []
    }
  };
}
