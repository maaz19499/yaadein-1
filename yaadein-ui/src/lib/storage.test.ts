import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getGuestAuth, saveGuestAuth, type StoredGuestAuth } from "./storage";

function fakeLocalStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

const auth: StoredGuestAuth = {
  eventId: "e1",
  guestName: "Asha",
  guestSessionId: "g1",
  authenticatedAt: "2026-01-01T00:00:00Z",
};

describe("guest auth storage", () => {
  let local: ReturnType<typeof fakeLocalStorage>;

  beforeEach(() => {
    local = fakeLocalStorage();
    vi.stubGlobal("window", { localStorage: local });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns what was saved for the same event", () => {
    saveGuestAuth(auth);
    expect(getGuestAuth("e1")).toEqual(auth);
  });

  it("keeps sessions for different events apart", () => {
    saveGuestAuth(auth);
    expect(getGuestAuth("e2")).toBeNull();
  });

  it("returns null and clears an entry that is not valid JSON", () => {
    local.setItem("yaadein_guest_auth_e1", "{broken");

    expect(getGuestAuth("e1")).toBeNull();
    expect(local.data.has("yaadein_guest_auth_e1")).toBe(false);
  });

  it("returns null and clears an entry missing required fields", () => {
    local.setItem("yaadein_guest_auth_e1", JSON.stringify({ eventId: "e1", guestName: "Asha" }));

    expect(getGuestAuth("e1")).toBeNull();
    expect(local.data.has("yaadein_guest_auth_e1")).toBe(false);
  });

  it("rejects an entry saved under a different event id", () => {
    local.setItem("yaadein_guest_auth_e1", JSON.stringify({ ...auth, eventId: "other" }));

    expect(getGuestAuth("e1")).toBeNull();
  });

  it("returns null when storage is blocked", () => {
    vi.stubGlobal("window", {
      get localStorage(): Storage {
        throw new Error("SecurityError");
      },
    });

    expect(getGuestAuth("e1")).toBeNull();
    expect(() => saveGuestAuth(auth)).not.toThrow();
  });

  it("returns null on the server where there is no window", () => {
    vi.unstubAllGlobals();

    expect(getGuestAuth("e1")).toBeNull();
  });
});
