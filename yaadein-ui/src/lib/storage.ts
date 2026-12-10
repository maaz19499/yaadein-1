const GUEST_AUTH_KEY_PREFIX = 'yaadein_guest_auth_';

export interface StoredGuestAuth {
  eventId: string;
  guestName: string;
  guestSessionId: string;
  authenticatedAt: string;
}

function isStoredGuestAuth(value: unknown): value is StoredGuestAuth {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.eventId === 'string' &&
    typeof v.guestName === 'string' &&
    typeof v.guestSessionId === 'string'
  );
}

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    // Storage can be blocked (private mode, disabled cookies).
    return null;
  }
}

/** The guest session saved when this browser joined the event, if any. */
export function getGuestAuth(eventId: string): StoredGuestAuth | null {
  const store = storage();
  if (!store) return null;

  const key = `${GUEST_AUTH_KEY_PREFIX}${eventId}`;
  const raw = store.getItem(key);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (isStoredGuestAuth(parsed) && parsed.eventId === eventId) {
      return parsed;
    }
  } catch {
    // fall through and discard the corrupt entry
  }
  store.removeItem(key);
  return null;
}

export function saveGuestAuth(auth: StoredGuestAuth): void {
  storage()?.setItem(`${GUEST_AUTH_KEY_PREFIX}${auth.eventId}`, JSON.stringify(auth));
}
