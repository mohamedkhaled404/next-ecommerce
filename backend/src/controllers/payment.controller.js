import Stripe from 'stripe';
import Order from '../models/Order.js';
import logger from '../utils/logger.js';

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export const stripeWebhook = async (req, res) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ success: false, message: 'Stripe webhook is not configured' });
  }

  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error('Stripe webhook bad sig', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    await Order.updateOne(
      { stripePaymentIntentId: intent.id },
      { paymentStatus: 'paid', status: 'confirmed' }
    );
  } else if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object;
    await Order.updateOne({ stripePaymentIntentId: intent.id }, { paymentStatus: 'failed' });
  }
  res.json({ received: true });
};
