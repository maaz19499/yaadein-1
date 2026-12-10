import { NextResponse } from 'next/server';
import { env } from '@/env';
import { createClient } from '@/lib/supabase/server';

/**
 * Forwards a payment call to the API with the signed-in user's token. The API owns
 * pricing, signature checks and activation; this route only relays the request and
 * the response, so the browser never talks to Razorpay's secrets or sets an amount.
 */
export async function forwardToApi(path: string, body: unknown): Promise<NextResponse> {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return NextResponse.json({ detail: 'Not authenticated.' }, { status: 401 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(new URL(path, env.NEXT_PUBLIC_API_BASE_URL), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ detail: 'Payment service is unreachable.' }, { status: 502 });
  }

  const data: unknown = await upstream.json().catch(() => ({ detail: upstream.statusText }));
  return NextResponse.json(data, { status: upstream.status });
}
