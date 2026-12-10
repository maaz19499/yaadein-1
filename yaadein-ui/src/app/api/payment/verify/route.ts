import { NextRequest, NextResponse } from 'next/server';
import { forwardToApi } from '@/lib/payment/forward';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (
    !body ||
    typeof body.razorpayOrderId !== 'string' ||
    typeof body.razorpayPaymentId !== 'string' ||
    typeof body.razorpaySignature !== 'string'
  ) {
    return NextResponse.json({ detail: 'Incomplete payment details.' }, { status: 400 });
  }

  return forwardToApi('/api/v1/payments/verify', {
    razorpayOrderId: body.razorpayOrderId,
    razorpayPaymentId: body.razorpayPaymentId,
    razorpaySignature: body.razorpaySignature,
  });
}
