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
  guestPin?: string;
  hostId?: string | null;
  storageExpiresAt?: string | null;
  uploadExpiresAt?: string | null;
  faceClustered?: boolean;
  isWedding?: boolean;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string
}

export interface EventPublic {
  id: string;
  slug: string;
  plan: PlanTier | null;
  enableFaceSearch: boolean;
  isWedding: boolean;
}

export interface CreateEventPayload {
  slug: string;
  face_search_enabled?: boolean;
  is_wedding?: boolean;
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

export interface UpdateEventPayload {
  slug?: string | null;
  face_search_enabled?: boolean | null;
  is_wedding?: boolean | null;
}

export interface GuestCreatePayload {
  guest_session_id: string;
  name: string;
  phone?: string | null;
  face_search_consent: boolean;
}

export interface GuestSession {
  guest_session_id: string;
  name: string | null;
  face_search_consent: boolean;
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
