import { api } from './client';
import { mockMediaService } from './media.service.mock';
import type {
  ConfirmUploadPayload,
  ConfirmUploadResponse,
  Media,
  PresignedUrlRequest,
  PresignedUrlResponse,
} from '@/types/api/media.types';
import type { Album, GalleryResponse } from '@/types/api/gallery.types';

const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

function mapMediaResponse(media: {
  id: string;
  event_id: string;
  uploaded_by?: string | null;
  guest_session_id?: string | null;
  type?: string | null;
  r2_object_key: string;
  status?: string | null;
  file_size_bytes?: number | null;
  mime_type?: string | null;
  width?: number | null;
  height?: number | null;
  thumbnail_url?: string | null;
  created_at: string;
}): Media {
  const assetUrl = media.thumbnail_url ?? media.r2_object_key;

  return {
    id: media.id,
    eventId: media.event_id,
    uploadedBy: media.uploaded_by ?? null,
    guestSessionId: media.guest_session_id ?? null,
    url: assetUrl,
    thumbnailUrl: assetUrl,
    type: media.type ?? 'photo',
    status: media.status ?? 'processing',
    sizeBytes: media.file_size_bytes ?? 0,
    mimeType: media.mime_type ?? null,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    albumIds: [],
    r2ObjectKey: media.r2_object_key,
    createdAt: media.created_at,
  };
}

function mapAlbumResponse(album: {
  id: string;
  name: string;
}): Album {
  return {
    id: album.id,
    name: album.name,
    emoji: '📁',
    mediaCount: 0,
  };
}

const realMediaService = {
  requestPresignedUrls: (req: PresignedUrlRequest, eventId?: string, guestSessionId?: string) =>
    api.post<PresignedUrlResponse>('/api/v1/uploads/presign', {
      event_id: req.eventId,
      files: req.files.map((file) => ({
        client_file_id: file.clientFileId,
        file_name: file.fileName,
        file_size_bytes: file.fileSizeBytes,
        mime_type: file.mimeType,
        checksum: file.checksum ?? null,
      })),
    }, {
      headers: {
        ...(eventId ? { 'X-Event-ID': eventId } : {}),
        ...(guestSessionId ? { 'X-Guest-Session-ID': guestSessionId } : {}),
      },
      skipAuth: !!guestSessionId,
    }),
    
  confirmUpload: (payload: ConfirmUploadPayload, eventId?: string, guestSessionId?: string) =>
    api.post<ConfirmUploadResponse>('/api/v1/media/confirm', {
      event_id: payload.eventId,
      idempotency_key: payload.idempotencyKey,
      r2_object_key: payload.r2ObjectKey,
      r2_upload_id: payload.r2UploadId ?? null,
    }, {
      headers: {
        ...(eventId ? { 'X-Event-ID': eventId } : {}),
        ...(guestSessionId ? { 'X-Guest-Session-ID': guestSessionId } : {}),
      },
      skipAuth: !!guestSessionId,
    }),
    
  async getGallery(eventId: string, params: { albumId?: string; cursor?: string; search?: string; limit: number }): Promise<GalleryResponse> {
    if (params.albumId) {
      const media = await api.get<Array<{
        id: string;
        event_id: string;
        uploaded_by?: string | null;
        guest_session_id?: string | null;
        type?: string | null;
        r2_object_key: string;
        status?: string | null;
        file_size_bytes?: number | null;
        mime_type?: string | null;
        width?: number | null;
        height?: number | null;
        thumbnail_url?: string | null;
        created_at: string;
      }>>(`/api/v1/events/${eventId}/albums/${params.albumId}`, {
        skipAuth: false,
      });

      return {
        media: media.map(mapMediaResponse),
        albums: [],
        totalCount: media.length,
      };
    }

    return {
      media: [],
      albums: [],
      totalCount: 0,
    };
  },

  async getAlbums(eventId: string): Promise<Album[]> {
    const response = await api.get<Array<{
      id: string;
      name: string;
    }>>(`/api/v1/events/${eventId}/albums`, {
      skipAuth: false,
    });

    return response.map(mapAlbumResponse);
  },

  faceSearch: async () => ({ mediaIds: [] }),
    
  deleteMedia: async () => undefined,
};

export const mediaService = USE_MOCK_API ? mockMediaService : realMediaService;

if (typeof window !== 'undefined') {
  console.log(`🔧 Media Service: Using ${USE_MOCK_API ? 'MOCK' : 'REAL'} API`);
}
