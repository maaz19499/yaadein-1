import { NextRequest, NextResponse } from 'next/server';
import { forwardToApi } from '@/lib/payment/forward';

// Only these fields are relayed. Amount, user and currency are decided by the API.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.eventId !== 'string' || typeof body.plan !== 'string') {
    return NextResponse.json({ detail: 'eventId and plan are required.' }, { status: 400 });
  }

  const addOnIds = Array.isArray(body.addOnIds)
    ? body.addOnIds.filter((id: unknown): id is string => typeof id === 'string')
    : [];

  return forwardToApi('/api/v1/payments/orders', {
    eventId: body.eventId,
    plan: body.plan,
    addOnIds,
  });
}
