import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { connectDB } from '@/lib/db/connect';
import { Order } from '@/lib/db/models';
import { getStripe } from '@/lib/server/stripe';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const stripe = getStripe();
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !whSecret) {
    return NextResponse.json({ success: false, message: 'Stripe webhook is not configured' }, { status: 503 });
  }
  const sig = req.headers.get('stripe-signature');
  if (!sig) return NextResponse.json({ message: 'Missing signature' }, { status: 400 });
  const buf = Buffer.from(await req.arrayBuffer());
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(buf, sig, whSecret);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Webhook error';
    return NextResponse.json({ message: msg }, { status: 400 });
  }
  await connectDB();
  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object as Stripe.PaymentIntent;
    await Order.updateOne(
      { stripePaymentIntentId: intent.id },
      { paymentStatus: 'paid', status: 'confirmed' },
    );
  } else if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object as Stripe.PaymentIntent;
    await Order.updateOne({ stripePaymentIntentId: intent.id }, { paymentStatus: 'failed' });
  }
  return NextResponse.json({ received: true });
}
