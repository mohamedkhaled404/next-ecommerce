import Stripe from 'stripe';
import ApiError from '../utils/ApiError.js';

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export const createPaymentIntent = (amount, currency = 'usd', metadata = {}) => {
  if (!stripe) throw new ApiError(503, 'Stripe is not configured. Use cash on delivery or set STRIPE_SECRET_KEY.');
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100), currency: currency.toLowerCase(), metadata,
    automatic_payment_methods: { enabled: true },
  });
};
