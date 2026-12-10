import { api, type RequestOptions } from './client';
import { mockEventsService } from './events.service.mock';
import type {
  Event,
  EventQrData,
  EventStatus,
  EventType,
  GuestCreatePayload,
  GuestRegistrationResponse,
  LegacyCreateEventPayload,
  UpdateEventPayload,
} from '@/types/api/events.types';

const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

/** Event as the API returns it (camelCase). Public responses omit the host-only fields. */
export interface EventApiResponse {
  id: string;
  slug: string;
  name?: string | null;
  type?: string | null;
  date?: string | null;
  city?: string | null;
  coverPhotoUrl?: string | null;
  status?: string | null;
  plan?: string | null;
  photoCount?: number;
  videoCount?: number;
  guestCount?: number;
  hostId?: string | null;
  storageExpiresAt?: string | null;
  uploadExpiresAt?: string | null;
  expiresAt?: string | null;
  faceClustered?: boolean;
  faceSearchEnabled?: boolean;
  isWedding?: boolean;
  shareUrl?: string | null;
  guestPin?: string | null;
  hasPin?: boolean;
  createdAt?: string;
}

export function mapEventResponse(event: EventApiResponse): Event {
  const createdAt = event.createdAt ?? new Date().toISOString();

  return {
    id: event.id,
    slug: event.slug,
    name: event.name ?? event.slug,
    type: (event.type ?? undefined) as EventType | undefined,
    date: event.date ?? createdAt,
    city: event.city ?? '',
    coverPhotoUrl: event.coverPhotoUrl ?? undefined,
    status: (event.status ?? 'active') as EventStatus,
    plan: event.plan ?? null,
    photoCount: event.photoCount ?? 0,
    videoCount: event.videoCount ?? 0,
    guestCount: event.guestCount ?? 0,
    expiresAt: event.expiresAt ?? event.storageExpiresAt ?? event.uploadExpiresAt ?? createdAt,
    createdAt,
    enableFaceSearch: event.faceSearchEnabled ?? false,
    shareUrl: event.shareUrl ?? `/e/${event.slug}`,
    guestPin: event.guestPin ?? undefined,
    hasPin: event.hasPin ?? false,
    hostId: event.hostId ?? null,
    storageExpiresAt: event.storageExpiresAt ?? null,
    uploadExpiresAt: event.uploadExpiresAt ?? null,
    faceClustered: event.faceClustered ?? false,
    isWedding: event.isWedding ?? false,
  };
}

const realEventsService = {
  async createEvent(payload: LegacyCreateEventPayload, options?: RequestOptions): Promise<Event> {
    const response = await api.post<EventApiResponse>(
      '/api/v1/events',
      {
        name: payload.name,
        type: payload.type,
        date: payload.date,
        city: payload.city,
        coverPhotoUrl: payload.coverPhotoUrl,
        plan: payload.plan,
        guestPin: payload.guestPin || undefined,
        enableFaceSearch: payload.enableFaceSearch ?? false,
        isWedding: payload.type === 'wedding',
      },
      options
    );

    return mapEventResponse(response);
  },

  /**
   * Accepts a UUID or a slug. Sends the user's token when there is one, so the host also
   * gets `guestPin`; guests get the public view.
   */
  async getEvent(idOrSlug: string, options?: RequestOptions): Promise<Event> {
    const response = await api.get<EventApiResponse>(
      `/api/v1/events/${encodeURIComponent(idOrSlug)}`,
      { redirectOnUnauthorized: false, ...options }
    );
    return mapEventResponse(response);
  },

  async listEvents(options?: RequestOptions): Promise<Event[]> {
    const response = await api.get<EventApiResponse[]>('/api/v1/events', options);
    return response.map(mapEventResponse);
  },

  async updateEvent(eventId: string, payload: UpdateEventPayload, options?: RequestOptions): Promise<Event> {
    const response = await api.patch<EventApiResponse>(`/api/v1/events/${eventId}`, payload, options);
    return mapEventResponse(response);
  },

  async getEventQR(eventId: string, options?: RequestOptions): Promise<EventQrData> {
    const event = await this.getEvent(eventId, options);
    const shareUrl = typeof window === 'undefined'
      ? `/e/${event.slug}`
      : `${window.location.origin}/e/${event.slug}`;

    return {
      qrUrl: shareUrl,
      shareUrl,
      whatsappUrl: `https://wa.me/?text=${encodeURIComponent(`Check out this event gallery: ${shareUrl}`)}`,
    };
  },

  /** Registers the guest. The server checks the PIN here (403 wrong, 429 throttled). */
  authenticateGuest: async (
    eventId: string,
    payload: GuestCreatePayload,
    options?: RequestOptions
  ): Promise<GuestRegistrationResponse> =>
    api.post<GuestRegistrationResponse>(`/api/v1/events/${eventId}/guests`, payload, {
      ...options,
      skipAuth: true,
    }),
};

type EventsService = typeof realEventsService & typeof mockEventsService;

export const eventsService: EventsService = USE_MOCK_API ? mockEventsService : realEventsService;
