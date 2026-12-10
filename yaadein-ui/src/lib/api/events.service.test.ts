import { describe, expect, it } from "vitest";
import { mapEventResponse } from "./events.service";

describe("mapEventResponse", () => {
  it("reads the camelCase fields the API sends", () => {
    const event = mapEventResponse({
      id: "e1",
      slug: "priya-wedding",
      name: "Priya & Arjun",
      city: "Jaipur",
      status: "active",
      plan: "premium",
      photoCount: 12,
      videoCount: 3,
      guestCount: 40,
      faceSearchEnabled: true,
      hasPin: true,
      createdAt: "2026-01-01T00:00:00Z",
    });

    expect(event.name).toBe("Priya & Arjun");
    expect(event.city).toBe("Jaipur");
    expect(event.photoCount).toBe(12);
    expect(event.videoCount).toBe(3);
    expect(event.guestCount).toBe(40);
    expect(event.enableFaceSearch).toBe(true);
    expect(event.hasPin).toBe(true);
  });

  it("falls back to the slug when the name is hidden from a public response", () => {
    const event = mapEventResponse({ id: "e1", slug: "priya-wedding" });
    expect(event.name).toBe("priya-wedding");
  });

  it("defaults counts and flags to zero and false", () => {
    const event = mapEventResponse({ id: "e1", slug: "s" });

    expect(event.photoCount).toBe(0);
    expect(event.videoCount).toBe(0);
    expect(event.guestCount).toBe(0);
    expect(event.enableFaceSearch).toBe(false);
    expect(event.hasPin).toBe(false);
  });

  it("builds a relative share url when the API sends none", () => {
    expect(mapEventResponse({ id: "e1", slug: "my-event" }).shareUrl).toBe("/e/my-event");
  });

  it("uses the first available expiry date", () => {
    const event = mapEventResponse({
      id: "e1",
      slug: "s",
      storageExpiresAt: "2027-01-01T00:00:00Z",
      createdAt: "2026-01-01T00:00:00Z",
    });
    expect(event.expiresAt).toBe("2027-01-01T00:00:00Z");
  });
});
