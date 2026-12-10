import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./media.service", () => ({
  mediaService: {
    requestPresignedUrls: vi.fn(),
    confirmUpload: vi.fn(),
  },
}));

import { mediaService } from "./media.service";
import { uploadFiles } from "./upload.service";
import type { Media, PresignedUpload } from "@/types/api/media.types";

const requestPresignedUrls = vi.mocked(mediaService.requestPresignedUrls);
const confirmUpload = vi.mocked(mediaService.confirmUpload);

const confirmedMedia = { id: "m1", eventId: "e1" } as Media;

function presigned(chunkCount: number, chunkSizeBytes = 4): PresignedUpload {
  return {
    clientFileId: "c1",
    r2UploadId: "upload-1",
    r2ObjectKey: "events/e1/file.jpg",
    idempotencyKey: "idem-1",
    chunkSizeBytes,
    chunks: Array.from({ length: chunkCount }, (_, i) => ({
      partNumber: i + 1,
      url: `https://storage.example/part-${i + 1}`,
    })),
  };
}

function makeFile(size: number) {
  return new File([new Uint8Array(size)], "photo.jpg", { type: "image/jpeg" });
}

describe("uploadFiles", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
    confirmUpload.mockResolvedValue(confirmedMedia);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    requestPresignedUrls.mockReset();
    confirmUpload.mockReset();
  });

  it("slices the file by the API's chunk size and uploads each part to its url", async () => {
    requestPresignedUrls.mockResolvedValue({ files: [presigned(3, 4)] });
    const onProgress = vi.fn();

    await uploadFiles({
      eventId: "e1",
      files: [makeFile(10)],
      onProgress,
      onFileComplete: vi.fn(),
      onError: vi.fn(),
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "https://storage.example/part-1",
      "https://storage.example/part-2",
      "https://storage.example/part-3",
    ]);
    expect(fetchMock.mock.calls.map(([, init]) => (init.body as Blob).size)).toEqual([4, 4, 2]);
    expect(onProgress.mock.calls.map(([, progress]) => progress)).toEqual([0, 33, 67, 100]);
  });

  it("confirms the upload with the guest session and reports the returned media", async () => {
    requestPresignedUrls.mockResolvedValue({ files: [presigned(1, 100)] });
    const onFileComplete = vi.fn();

    await uploadFiles({
      eventId: "e1",
      files: [makeFile(10)],
      guestSessionId: "guest-1",
      onProgress: vi.fn(),
      onFileComplete,
      onError: vi.fn(),
    });

    expect(confirmUpload).toHaveBeenCalledWith(
      {
        eventId: "e1",
        idempotencyKey: "idem-1",
        r2ObjectKey: "events/e1/file.jpg",
        r2UploadId: "upload-1",
      },
      "guest-1"
    );
    expect(onFileComplete).toHaveBeenCalledWith(0, confirmedMedia);
  });

  it("retries a failed chunk and still completes", async () => {
    vi.useFakeTimers();
    requestPresignedUrls.mockResolvedValue({ files: [presigned(1, 100)] });
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const onFileComplete = vi.fn();
    const onError = vi.fn();

    const done = uploadFiles({
      eventId: "e1",
      files: [makeFile(10)],
      onProgress: vi.fn(),
      onFileComplete,
      onError,
    });
    await vi.advanceTimersByTimeAsync(5_000);
    await done;

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onFileComplete).toHaveBeenCalledTimes(1);
    expect(onError).not.toHaveBeenCalled();
  });

  it("gives up after five attempts, reports the error and does not confirm", async () => {
    vi.useFakeTimers();
    requestPresignedUrls.mockResolvedValue({ files: [presigned(1, 100)] });
    fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
    const onFileComplete = vi.fn();
    const onError = vi.fn();

    const done = uploadFiles({
      eventId: "e1",
      files: [makeFile(10)],
      onProgress: vi.fn(),
      onFileComplete,
      onError,
    });
    await vi.advanceTimersByTimeAsync(30_000);
    await done;

    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(0);
    expect(confirmUpload).not.toHaveBeenCalled();
    expect(onFileComplete).not.toHaveBeenCalled();
  });

  it("keeps uploading the other files when one fails", async () => {
    requestPresignedUrls.mockResolvedValue({ files: [presigned(1, 100), presigned(1, 100)] });
    confirmUpload
      .mockRejectedValueOnce(new Error("confirm failed"))
      .mockResolvedValueOnce(confirmedMedia);
    const onFileComplete = vi.fn();
    const onError = vi.fn();

    await uploadFiles({
      eventId: "e1",
      files: [makeFile(10), makeFile(10)],
      onProgress: vi.fn(),
      onFileComplete,
      onError,
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onFileComplete).toHaveBeenCalledTimes(1);
  });

  it("asks the API for urls with the guest session id", async () => {
    requestPresignedUrls.mockResolvedValue({ files: [presigned(1, 100)] });

    await uploadFiles({
      eventId: "e1",
      files: [makeFile(10)],
      guestSessionId: "guest-1",
      onProgress: vi.fn(),
      onFileComplete: vi.fn(),
      onError: vi.fn(),
    });

    const [request, guestSessionId] = requestPresignedUrls.mock.calls[0];
    expect(guestSessionId).toBe("guest-1");
    expect(request.eventId).toBe("e1");
    expect(request.files[0]).toMatchObject({
      fileName: "photo.jpg",
      fileSizeBytes: 10,
      mimeType: "image/jpeg",
    });
  });
});
