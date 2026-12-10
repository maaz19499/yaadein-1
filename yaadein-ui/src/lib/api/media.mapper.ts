import type { Media, MediaStatus, MediaType } from '@/types/api/media.types';
import type { Album, GalleryResponse } from '@/types/api/gallery.types';

/** Wire format of `MediaResponse` from the API (camelCase). */
export interface MediaApiResponse {
  id: string;
  eventId: string;
  uploadedBy?: string | null;
  guestSessionId?: string | null;
  type?: string | null;
  status?: string | null;
  url?: string | null;
  thumbnailUrl?: string | null;
  r2ObjectKey?: string | null;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
  albumIds?: string[] | null;
  createdAt: string;
}

export interface AlbumApiResponse {
  id: string;
  name: string;
  emoji?: string | null;
  mediaCount?: number | null;
}

export interface GalleryApiResponse {
  media: MediaApiResponse[];
  albums: AlbumApiResponse[];
  totalCount: number;
  nextCursor?: string | null;
}

const DEFAULT_ALBUM_EMOJI = '📁';

/** The API stores `image`/`video`; the UI components speak `photo`/`video`. */
export function mapMediaType(apiType: string | null | undefined): MediaType {
  return apiType === 'video' ? 'video' : 'photo';
}

/** Collapses the API's pipeline states into the few the UI renders. */
export function mapMediaStatus(apiStatus: string | null | undefined): MediaStatus {
  switch (apiStatus) {
    case 'visible':
    case 'ready':
      return 'ready';
    case 'rejected':
    case 'duplicate':
      return 'rejected';
    default:
      // pending_verify, scanning, processing, or unknown
      return 'processing';
  }
}

export function mapMedia(media: MediaApiResponse): Media {
  const url = media.url ?? '';
  return {
    id: media.id,
    eventId: media.eventId,
    uploadedBy: media.uploadedBy ?? null,
    guestSessionId: media.guestSessionId ?? null,
    url,
    thumbnailUrl: media.thumbnailUrl ?? url,
    type: mapMediaType(media.type),
    status: mapMediaStatus(media.status),
    sizeBytes: media.fileSizeBytes ?? 0,
    mimeType: media.mimeType ?? null,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    duration: media.durationSeconds ?? undefined,
    albumIds: media.albumIds ?? [],
    r2ObjectKey: media.r2ObjectKey ?? undefined,
    createdAt: media.createdAt,
  };
}

export function mapAlbum(album: AlbumApiResponse): Album {
  return {
    id: album.id,
    name: album.name,
    emoji: album.emoji || DEFAULT_ALBUM_EMOJI,
    mediaCount: album.mediaCount ?? 0,
  };
}

export function mapGallery(response: GalleryApiResponse): GalleryResponse {
  return {
    media: response.media.map(mapMedia),
    albums: response.albums.map(mapAlbum),
    totalCount: response.totalCount,
    nextCursor: response.nextCursor ?? undefined,
  };
}
