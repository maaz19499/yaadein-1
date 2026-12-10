import { describe, expect, it } from "vitest";
import {
  mapAlbum,
  mapGallery,
  mapMedia,
  mapMediaStatus,
  mapMediaType,
  type MediaApiResponse,
} from "./media.mapper";

const apiMedia: MediaApiResponse = {
  id: "m1",
  eventId: "e1",
  type: "image",
  status: "visible",
  url: "https://cdn.example/m1.jpg",
  fileSizeBytes: 2048,
  durationSeconds: 12,
  createdAt: "2026-01-01T00:00:00Z",
};

describe("mapMediaType", () => {
  it("maps the API's image type to photo", () => {
    expect(mapMediaType("image")).toBe("photo");
  });

  it("keeps video as video", () => {
    expect(mapMediaType("video")).toBe("video");
  });

  it("falls back to photo when the type is missing", () => {
    expect(mapMediaType(null)).toBe("photo");
    expect(mapMediaType(undefined)).toBe("photo");
  });
});

describe("mapMediaStatus", () => {
  it.each([
    ["visible", "ready"],
    ["ready", "ready"],
    ["rejected", "rejected"],
    ["duplicate", "rejected"],
    ["pending_verify", "processing"],
    ["scanning", "processing"],
    ["something_new", "processing"],
    [null, "processing"],
  ])("maps %s to %s", (input, expected) => {
    expect(mapMediaStatus(input)).toBe(expected);
  });
});

describe("mapMedia", () => {
  it("renames API fields to the UI's names", () => {
    const media = mapMedia(apiMedia);

    expect(media.type).toBe("photo");
    expect(media.status).toBe("ready");
    expect(media.sizeBytes).toBe(2048);
    expect(media.duration).toBe(12);
  });

  it("uses the full url when there is no thumbnail", () => {
    expect(mapMedia(apiMedia).thumbnailUrl).toBe("https://cdn.example/m1.jpg");
  });

  it("prefers the thumbnail when the API sends one", () => {
    const media = mapMedia({ ...apiMedia, thumbnailUrl: "https://cdn.example/t.jpg" });
    expect(media.thumbnailUrl).toBe("https://cdn.example/t.jpg");
  });

  it("fills safe defaults for missing optional fields", () => {
    const media = mapMedia({ id: "m2", eventId: "e1", createdAt: "2026-01-01T00:00:00Z" });

    expect(media.url).toBe("");
    expect(media.sizeBytes).toBe(0);
    expect(media.albumIds).toEqual([]);
    expect(media.status).toBe("processing");
  });
});

describe("mapAlbum", () => {
  it("defaults the emoji and count", () => {
    expect(mapAlbum({ id: "a1", name: "Ceremony" })).toEqual({
      id: "a1",
      name: "Ceremony",
      emoji: "📁",
      mediaCount: 0,
    });
  });

  it("keeps the emoji and count the API sends", () => {
    const album = mapAlbum({ id: "a1", name: "Ceremony", emoji: "💍", mediaCount: 9 });
    expect(album.emoji).toBe("💍");
    expect(album.mediaCount).toBe(9);
  });
});

describe("mapGallery", () => {
  it("maps media and albums and turns a null cursor into undefined", () => {
    const gallery = mapGallery({
      media: [apiMedia],
      albums: [{ id: "a1", name: "Ceremony" }],
      totalCount: 1,
      nextCursor: null,
    });

    expect(gallery.media).toHaveLength(1);
    expect(gallery.albums).toHaveLength(1);
    expect(gallery.totalCount).toBe(1);
    expect(gallery.nextCursor).toBeUndefined();
  });

  it("passes a cursor through", () => {
    const gallery = mapGallery({ media: [], albums: [], totalCount: 0, nextCursor: "abc" });
    expect(gallery.nextCursor).toBe("abc");
  });
});
