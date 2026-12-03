export type DayDuration = 'half' | 'full';

export interface DaySchedule {
  date: string;
  duration: DayDuration; // 'half' = 4h, 'full' = 8h
}

export interface Producer {
  id: string;
  slug: string;
  name: string;
  address: string;
  city: string | null;
  latitude: number;
  longitude: number;
  google_business_id: string | null;
  google_place_id: string | null;
  google_maps_url: string | null;
  producer_types: string[];
  description: string | null;
  phone: string | null;
  website: string | null;
  logo_url: string | null;
  active: boolean;
  internal_notes: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  // Meal service fields
  repas_sur_place: boolean;
  type_repas: string | null;
  jours_service: string | null;
  commentaire_repas: string | null;
  // Passport program
  passeport_buvons: boolean;
  // Photos
  photos_etablissement: string[] | null;
  photos_produits: string[] | null;
  // Runtime fields
  mock_opening_hours?: any;
  distanceFromPrevious?: number;
  distanceFromStart?: number;
  isOpenNow?: boolean | null;
  openingHoursText?: string[];
  openStatusError?: string;
  isMealStop?: boolean;
  isPassportStop?: boolean;
  // Time per visit (minutes) – can be overridden per producer
  visit_duration_minutes?: number;
}

export interface DayItinerary {
  date: string;
  duration: DayDuration;
  availableHours: number;
  producers: Producer[];
  totalDistance: number;
  estimatedDriveTime: number;  // minutes
  estimatedVisitTime: number;  // minutes
  estimatedTotalTime: number;  // minutes
  availableCount: number;
  feasible: boolean;
}

export interface ItineraryResponse {
  success: boolean;
  itinerary: DayItinerary[];
  stats: {
    totalProducers: number;
    totalDistance: number;
    totalDriveTime: number;
    totalVisitTime: number;
  };
  message: string;
}

export const PRODUCER_TYPES = [
  { value: 'microbrasserie', label: 'Microbrasseries' },
  { value: 'vignoble', label: 'Vignobles' },
  { value: 'cidrerie', label: 'Cidreries' },
  { value: 'distillerie', label: 'Distilleries' },
  { value: 'alcool_miel', label: 'Alcools de miels' },
  { value: 'autre', label: 'Autres producteurs' },
];

// Configurable constants (would come from admin settings in future)
export const DURATION_HOURS: Record<DayDuration, number> = {
  half: 4,
  full: 8,
};

export const DEFAULT_VISIT_MINUTES = 60; // 1 hour per producer
