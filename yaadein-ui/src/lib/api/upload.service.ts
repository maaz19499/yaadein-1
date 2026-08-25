import { mediaService } from './media.service';
import type { Media, PresignedUpload, PresignedUrlRequest } from '@/types/api/media.types';
import { ApiError } from './client';

const CHUNK_SIZE = 8 * 1024 * 1024;
const MAX_CONCURRENT_UPLOADS = 4;
const MAX_CHUNK_RETRIES = 5;

interface UploadFilesParams {
  eventId: string;
  files: File[];
  faceConsent: boolean;
  guestSessionId?: string;
  onProgress: (fileIndex: number, progress: number) => void;
  onFileComplete: (fileIndex: number, media: Media) => void;
  onError: (fileIndex: number, error: Error) => void;
}

async function uploadChunkWithRetry(
  partUrl: string,
  chunk: Blob,
  attempt = 0
): Promise<void> {
  try {
    const response = await fetch(partUrl, {
      method: 'PUT',
      body: chunk,
      headers: { 'Content-Type': 'application/octet-stream' },
    });

    if (!response.ok) {
      throw new ApiError(`Chunk upload failed with status ${response.status}`, response.status);
    }
  } catch (error) {
    if (attempt >= MAX_CHUNK_RETRIES - 1) {
      throw error instanceof Error ? error : new Error(String(error));
    }
    const delayMs = Math.pow(2, attempt) * 1000;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return uploadChunkWithRetry(partUrl, chunk, attempt + 1);
  }
}

async function uploadSingleFile(
  file: File,
  fileIndex: number,
  eventId: string,
  uploadMeta: PresignedUpload,
  guestSessionId: string | undefined,
  onProgress: (fileIndex: number, progress: number) => void
): Promise<Media> {
  const effectiveChunkSize = uploadMeta.chunkSizeBytes || CHUNK_SIZE;
  const totalChunks = uploadMeta.chunks.length;

  for (let partIndex = 0; partIndex < totalChunks; partIndex++) {
    const start = partIndex * effectiveChunkSize;
    const end = Math.min(start + effectiveChunkSize, file.size);
    const chunk = file.slice(start, end);

    await uploadChunkWithRetry(uploadMeta.chunks[partIndex].url, chunk);
    onProgress(fileIndex, Math.round(((partIndex + 1) / totalChunks) * 100));
  }

  await mediaService.confirmUpload({
    eventId,
    idempotencyKey: uploadMeta.idempotencyKey,
    r2ObjectKey: uploadMeta.r2ObjectKey,
    r2UploadId: uploadMeta.r2UploadId ?? null,
  }, eventId, guestSessionId);

  return {
    id: uploadMeta.clientFileId,
    eventId,
    guestSessionId: guestSessionId ?? null,
    url: URL.createObjectURL(file),
    thumbnailUrl: URL.createObjectURL(file),
    type: file.type.startsWith('video/') ? 'video' : 'photo',
    status: 'processing',
    sizeBytes: file.size,
    mimeType: file.type,
    albumIds: [],
    r2ObjectKey: uploadMeta.r2ObjectKey,
    createdAt: new Date().toISOString(),
  };
}

function createSemaphore(limit: number) {
  let active = 0;
  const queue: Array<() => void> = [];

  const acquire = (): Promise<void> =>
    new Promise((resolve) => {
      if (active < limit) {
        active++;
        resolve();
      } else {
        queue.push(() => {
          active++;
          resolve();
        });
      }
    });

  const release = () => {
    active--;
    const next = queue.shift();
    if (next) next();
  };

  return { acquire, release };
}

export async function uploadFiles(params: UploadFilesParams): Promise<void> {
  const { eventId, files, faceConsent, guestSessionId, onProgress, onFileComplete, onError } = params;

  const request: PresignedUrlRequest = {
    eventId,
    files: files.map((file, index) => ({
      clientFileId: `${index}-${file.name}-${file.lastModified}`,
      fileName: file.name,
      fileSizeBytes: file.size,
      mimeType: file.type,
      checksum: null,
    })),
  };

  const { files: uploads } = await mediaService.requestPresignedUrls(request, eventId, guestSessionId);
  const semaphore = createSemaphore(MAX_CONCURRENT_UPLOADS);

  const uploadTasks = files.map((file, fileIndex) => async () => {
    await semaphore.acquire();
    try {
      onProgress(fileIndex, 0);
      const media = await uploadSingleFile(
        file,
        fileIndex,
        eventId,
        uploads[fileIndex],
        guestSessionId,
        onProgress
      );
      onFileComplete(fileIndex, media);
    } catch (error) {
      onError(fileIndex, error instanceof Error ? error : new Error(String(error)));
    } finally {
      semaphore.release();
    }
  });

  await Promise.all(uploadTasks.map((task) => task()));
}
