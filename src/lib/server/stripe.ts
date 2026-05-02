import Stripe from 'stripe';
import { ApiError } from './ApiError';

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export async function createPaymentIntent(
  amount: number,
  currency = 'usd',
  metadata: Record<string, string> = {},
) {
  const stripe = getStripe();
  if (!stripe) throw new ApiError(503, 'Stripe is not configured. Use cash on delivery or set STRIPE_SECRET_KEY.');
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: currency.toLowerCase(),
    metadata,
    automatic_payment_methods: { enabled: true },
  });
}
