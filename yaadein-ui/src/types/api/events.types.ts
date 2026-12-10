export type EventType = 'wedding' | 'birthday' | 'graduation' | 'corporate' | 'engagement' | 'other';
export type EventStatus = 'active' | 'expired' | 'archived' | 'pending';
export type PlanTier = 'starter' | 'basic' | 'premium' | 'elite' | 'pro' | string;

export interface Event {
  id: string;
  slug: string;
  name: string;
  type?: EventType;
  date: string;
  city: string;
  coverPhotoUrl?: string;
  status: EventStatus;
  plan: PlanTier | null;
  photoCount: number;
  videoCount: number;
  guestCount: number;
  expiresAt: string;
  createdAt: string;
  enableFaceSearch: boolean;
  shareUrl?: string;
  /** Only returned by the API to the event's host (or an admin). */
  guestPin?: string;
  /** True when guests must enter a PIN. Safe to expose to everyone. */
  hasPin?: boolean;
  hostId?: string | null;
  storageExpiresAt?: string | null;
  uploadExpiresAt?: string | null;
  faceClustered?: boolean;
  isWedding?: boolean;
}

export interface LegacyCreateEventPayload {
  name: string;
  type?: EventType;
  date: string;
  city: string;
  coverPhotoUrl?: string;
  plan: PlanTier;
  guestPin?: string;
  enableFaceSearch?: boolean;
}

/** Fields a host may edit. Status and plan change only through payment. */
export interface UpdateEventPayload {
  name?: string;
  type?: EventType;
  date?: string;
  city?: string;
  coverPhotoUrl?: string;
  guestPin?: string;
  enableFaceSearch?: boolean;
  isWedding?: boolean;
}

export interface GuestCreatePayload {
  guestSessionId: string;
  name: string;
  phone?: string | null;
  faceSearchConsent: boolean;
  /** Required when the event has a PIN. */
  pin?: string;
}

export interface GuestSession {
  guestSessionId: string;
  name: string | null;
  faceSearchConsent: boolean;
}

export interface GuestRegistrationResponse {
  status: string;
  guest: GuestSession;
}

export interface EventQrData {
  qrUrl: string;
  shareUrl: string;
  whatsappUrl: string;
}
