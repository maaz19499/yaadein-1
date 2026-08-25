export type MediaStatus = 'uploading' | 'processing' | 'ready' | 'rejected' | 'error' | string;
export type MediaType = 'photo' | 'video' | string;

export interface Media {
  id: string;
  eventId: string;
  uploadedBy?: string | null;
  guestSessionId?: string | null;
  url: string;
  thumbnailUrl: string;
  type: MediaType;
  status: MediaStatus;
  sizeBytes: number;
  mimeType?: string | null;
  width?: number;
  height?: number;
  duration?: number;
  albumIds: string[];
  faceEmbeddingId?: string;
  r2ObjectKey?: string;
  createdAt: string;
}

export interface PresignedUrlRequest {
  eventId: string;
  files: Array<{
    clientFileId: string;
    fileName: string;
    fileSizeBytes: number;
    mimeType: string;
    checksum?: string | null;
  }>;
}

export interface PresignedChunk {
  partNumber: number;
  url: string;
}

export interface PresignedUpload {
  clientFileId: string;
  r2UploadId?: string | null;
  r2ObjectKey: string;
  idempotencyKey: string;
  chunkSizeBytes?: number | null;
  chunks: PresignedChunk[];
}

export interface PresignedUrlResponse {
  files: PresignedUpload[];
}

export interface ConfirmUploadPayload {
  eventId: string;
  idempotencyKey: string;
  r2ObjectKey: string;
  r2UploadId?: string | null;
}

export interface ConfirmUploadResponse {
  status: string;
  message: string;
}
