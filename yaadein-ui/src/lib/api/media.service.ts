import { api } from './client';
import { mockMediaService } from './media.service.mock';
import { mapGallery, mapMedia } from './media.mapper';
import type { GalleryApiResponse, MediaApiResponse } from './media.mapper';
import { getGuestAuth } from '@/lib/storage';
import type {
  ConfirmUploadPayload,
  Media,
  PresignedUrlRequest,
  PresignedUrlResponse,
} from '@/types/api/media.types';
import type { GalleryResponse } from '@/types/api/gallery.types';

const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

export interface ExportStatus {
  /** `queued`, `processing`, `ready` or `failed`. */
  status: string;
  downloadUrl: string | null;
}

/** Headers that identify a registered guest to the API (alongside any host JWT). */
function guestHeaders(eventId: string, guestSessionId?: string): Record<string, string> {
  const sessionId = guestSessionId ?? getGuestAuth(eventId)?.guestSessionId;
  return sessionId
    ? { 'X-Event-ID': eventId, 'X-Guest-Session-ID': sessionId }
    : {};
}

const realMediaService = {
  requestPresignedUrls: (req: PresignedUrlRequest, guestSessionId?: string) =>
    api.post<PresignedUrlResponse>('/api/v1/uploads/presign', req, {
      headers: guestHeaders(req.eventId, guestSessionId),
      skipAuth: !!guestSessionId,
    }),

  async confirmUpload(
    payload: ConfirmUploadPayload,
    guestSessionId?: string
  ): Promise<Media> {
    const response = await api.post<MediaApiResponse>('/api/v1/media/confirm', payload, {
      headers: guestHeaders(payload.eventId, guestSessionId),
      skipAuth: !!guestSessionId,
    });
    return mapMedia(response);
  },

  async getGallery(
    eventId: string,
    params: { albumId?: string; cursor?: string; search?: string; limit: number }
  ): Promise<GalleryResponse> {
    const response = await api.get<GalleryApiResponse>(`/api/v1/events/${eventId}/gallery`, {
      params,
      headers: guestHeaders(eventId),
      redirectOnUnauthorized: false,
    });
    return mapGallery(response);
  },

  async faceSearch(eventId: string, image: File): Promise<{ mediaIds: string[] }> {
    const form = new FormData();
    form.append('image', image);
    return api.post<{ mediaIds: string[] }>(`/api/v1/events/${eventId}/face-search`, form, {
      headers: guestHeaders(eventId),
      redirectOnUnauthorized: false,
    });
  },

  async deleteMedia(mediaId: string, eventId: string, guestSessionId?: string): Promise<void> {
    await api.delete(`/api/v1/media/${mediaId}`, {
      headers: guestHeaders(eventId, guestSessionId),
      skipAuth: !!guestSessionId,
    });
  },

  /** A short-lived signed URL the browser can download straight from storage. */
  async getDownloadUrl(eventId: string, mediaId: string): Promise<string> {
    const response = await api.get<{ downloadUrl: string }>(
      `/api/v1/media/${eventId}/${mediaId}/download`,
      { params: { redirect: false }, headers: guestHeaders(eventId) }
    );
    return response.downloadUrl;
  },

  /** Queues a server-side ZIP of the whole event (host only). */
  async requestExport(eventId: string): Promise<string> {
    const response = await api.post<{ export_id: string }>(`/api/v1/events/${eventId}/exports`, {
      scope: 'full_event',
    });
    return response.export_id;
  },

  async getExportStatus(eventId: string, exportId: string): Promise<ExportStatus> {
    const response = await api.get<{ status: string; download_url: string | null }>(
      `/api/v1/events/${eventId}/exports/${exportId}`
    );
    return { status: response.status, downloadUrl: response.download_url };
  },
};

export const mediaService = USE_MOCK_API ? mockMediaService : realMediaService;
