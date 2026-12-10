import { createBrowserClient } from '@supabase/ssr';

/**
 * Calls `onMediaVisible` whenever a photo of this event finishes processing.
 *
 * Rows only become visible to guests once the worker flips `status` to `visible`,
 * so that UPDATE (not the initial INSERT) is the signal. The payload is a raw
 * database row without URLs, so callers should refetch from the API instead of
 * rendering it.
 */
export function subscribeToGallery(eventId: string, onMediaVisible: () => void): () => void {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const channel = supabase
    .channel(`gallery-${eventId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'media',
        filter: `event_id=eq.${eventId}`,
      },
      (payload) => {
        const row = payload.new as { status?: string };
        const previous = payload.old as { status?: string };
        if (row.status === 'visible' && previous.status !== 'visible') {
          onMediaVisible();
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
