import { api, type RequestOptions } from './client';
import { mockEventsService } from './events.service.mock';
import type {
  Event,
  EventPublic,
  EventQrData,
  GuestCreatePayload,
  GuestRegistrationResponse,
  LegacyCreateEventPayload,
  UpdateEventPayload,
} from '@/types/api/events.types';

const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapEventResponse(event: {
  id: string;
  slug: string;
  plan: string | null;
  face_search_enabled: boolean;
  created_at: string;
  host_id?: string | null;
  storage_expires_at?: string | null;
  upload_expires_at?: string | null;
  face_clustered?: boolean;
  is_wedding?: boolean;
}): Event {
  return {
    id: event.id,
    slug: event.slug,
    name: event.slug,
    date: event.created_at,
    city: '',
    status: 'active',
    plan: event.plan,
    photoCount: 0,
    videoCount: 0,
    guestCount: 0,
    expiresAt: event.storage_expires_at ?? event.upload_expires_at ?? event.created_at,
    createdAt: event.created_at,
    enableFaceSearch: event.face_search_enabled,
    shareUrl: `/e/${event.slug}`,
    hostId: event.host_id ?? null,
    storageExpiresAt: event.storage_expires_at ?? null,
    uploadExpiresAt: event.upload_expires_at ?? null,
    faceClustered: event.face_clustered ?? false,
    isWedding: event.is_wedding ?? false,
  };
}

function mapPublicEventResponse(event: {
  id: string;
  slug: string;
  plan: string | null;
  face_search_enabled: boolean;
  is_wedding: boolean;
}): Event {
  return {
    id: event.id,
    slug: event.slug,
    name: event.slug,
    date: new Date().toISOString(),
    city: '',
    status: 'active',
    plan: event.plan,
    photoCount: 0,
    videoCount: 0,
    guestCount: 0,
    expiresAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    enableFaceSearch: event.face_search_enabled,
    shareUrl: `/e/${event.slug}`,
    isWedding: event.is_wedding,
  };
}

const realEventsService = {
  async createEvent(payload: LegacyCreateEventPayload, options?: RequestOptions): Promise<Event> {
    const response = await api.post<{
      id: string;
      slug: string;
      plan: string | null;
      face_search_enabled: boolean;
      created_at: string;
      host_id?: string | null;
      storage_expires_at?: string | null;
      upload_expires_at?: string | null;
      face_clustered?: boolean;
      is_wedding?: boolean;
    }>(
      '/api/v1/events',
      {
        name: payload.name,
        type: payload.type,
        date: payload.date,
        city: payload.city,
        plan: payload.plan,
        guestPin: payload.guestPin,
        face_search_enabled: payload.enableFaceSearch ?? false,
        is_wedding: payload.type === 'wedding',
      },
      options
    );

    return {
      ...mapEventResponse(response),
      name: payload.name,
      type: payload.type,
      date: payload.date,
      city: payload.city,
      coverPhotoUrl: payload.coverPhotoUrl,
      guestPin: payload.guestPin,
    };
  },

  async getEvent(idOrSlug: string, options?: RequestOptions): Promise<Event> {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idOrSlug);

    if (isUuid) {
      const events = await api.get<Array<{
        id: string;
        slug: string;
        plan: string | null;
        face_search_enabled: boolean;
        created_at: string;
        host_id?: string | null;
        storage_expires_at?: string | null;
        upload_expires_at?: string | null;
        face_clustered?: boolean;
        is_wedding?: boolean;
      }>>('/api/v1/events', options);

      const matchedEvent = events.find((event) => event.id === idOrSlug);
      if (matchedEvent) {
        return mapEventResponse(matchedEvent);
      }
    }

    const response = await api.get<EventPublic | {
      id: string;
      slug: string;
      plan: string | null;
      face_search_enabled: boolean;
      is_wedding: boolean;
    }>(`/api/v1/events/slug/${idOrSlug}`, {
      ...options,
      skipAuth: true,
    });

    return mapPublicEventResponse(response as {
      id: string;
      slug: string;
      plan: string | null;
      face_search_enabled: boolean;
      is_wedding: boolean;
    });
  },

  async listEvents(options?: RequestOptions): Promise<Event[]> {
    const response = await api.get<Array<{
      id: string;
      slug: string;
      plan: string | null;
      face_search_enabled: boolean;
      created_at: string;
      host_id?: string | null;
      storage_expires_at?: string | null;
      upload_expires_at?: string | null;
      face_clustered?: boolean;
      is_wedding?: boolean;
    }>>('/api/v1/events', options);

    return response.map(mapEventResponse);
  },

  async updateEvent(eventId: string, payload: Partial<Event>, options?: RequestOptions): Promise<Event> {
    const updatePayload: UpdateEventPayload = {
      slug: eventId ?? null,
      face_search_enabled: payload.enableFaceSearch ?? null,
      is_wedding: payload.type ? payload.type === 'wedding' : payload.isWedding ?? null,
    };

    const response = await api.put<{
      id: string;
      slug: string;
      plan: string | null;
      face_search_enabled: boolean;
      created_at: string;
      host_id?: string | null;
      storage_expires_at?: string | null;
      upload_expires_at?: string | null;
      face_clustered?: boolean;
      is_wedding?: boolean;
    }>(`/api/v1/events/${eventId}`, updatePayload, options);

    return {
      ...mapEventResponse(response),
      ...payload,
    };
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

if (typeof window !== 'undefined') {
  console.log(`🔧 Events Service: Using ${USE_MOCK_API ? 'MOCK' : 'REAL'} API`);
}
