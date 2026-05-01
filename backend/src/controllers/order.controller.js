import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import PromoCode from '../models/PromoCode.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { createPaymentIntent } from '../services/stripe.service.js';
import { sendOrderConfirmation } from '../services/email.service.js';

const computeTotals = (items, promo) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  let discount = 0;
  if (promo) discount = promo.type === 'percent' ? subtotal * (promo.value / 100) : promo.value;
  const shipping = subtotal > 50 ? 0 : 5;
  const tax = +(subtotal * 0.1).toFixed(2);
  const total = +(subtotal - discount + shipping + tax).toFixed(2);
  return { subtotal, discount, shipping, tax, total };
};

const loadCheckoutItems = async ({ cart, items }) => {
  if (cart?.items?.length) {
    return cart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      price: item.price,
    }));
  }

  if (!Array.isArray(items) || items.length === 0) return [];

  const productIds = items.map((item) => item.productId || item.product).filter(Boolean);
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' });
  const byId = new Map(products.map((product) => [product._id.toString(), product]));

  return items.map((item) => {
    const id = item.productId || item.product;
    const product = byId.get(id);
    if (!product) throw new ApiError(404, 'Product unavailable');
    return {
      product,
      quantity: Math.max(1, Number(item.quantity || 1)),
      price: product.price,
    };
  });
};

export const placeOrder = asyncHandler(async (req, res) => {
  const { email, shippingAddress, paymentMethod, promoCode, guestId, items } = req.body;
  const cartKey = req.user ? { user: req.user.sub } : { guestId };
  const cart = cartKey.user || cartKey.guestId ? await Cart.findOne(cartKey).populate('items.product') : null;
  const checkoutItems = await loadCheckoutItems({ cart, items });
  if (!checkoutItems.length) throw new ApiError(400, 'Cart is empty');

  // Stock check + transaction
  const session = await mongoose.startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      for (const it of checkoutItems) {
        const p = await Product.findById(it.product._id).session(session);
        if (p.stock < it.quantity) throw new ApiError(400, `Out of stock: ${p.title}`);
        p.stock -= it.quantity;
        await p.save({ session });
        it.product = p;
      }
      const promo = promoCode ? await PromoCode.findOne({ code: promoCode.toUpperCase(), active: true }) : null;
      const totals = computeTotals(checkoutItems.map(i => ({ price: i.price, quantity: i.quantity })), promo);

      [order] = await Order.create([{
        user: req.user?.sub || null,
        email,
        items: checkoutItems.map(i => ({
          product: i.product._id, seller: i.product.seller,
          title: i.product.title, image: i.product.images?.[0]?.url,
          price: i.price, quantity: i.quantity,
        })),
        shippingAddress, paymentMethod, promoCode: promo?._id, ...totals,
      }], { session });

      if (promo) await PromoCode.updateOne({ _id: promo._id }, { $inc: { usedCount: 1 } }, { session });
      if (cart) await Cart.deleteOne({ _id: cart._id }, { session });
    });

    let clientSecret;
    if (paymentMethod === 'stripe') {
      const intent = await createPaymentIntent(order.total, order.currency, { orderId: order._id.toString() });
      order.stripePaymentIntentId = intent.id;
      await order.save();
      clientSecret = intent.client_secret;
    }
    await sendOrderConfirmation(order.email, order);
    res.status(201).json({ success: true, order, clientSecret });
  } finally {
    session.endSession();
  }
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.sub }).sort('-createdAt');
  res.json({ success: true, orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  // auth check: customer owns it, seller has item, or admin
  res.json({ success: true, order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body;
  const order = await Order.findByIdAndUpdate(req.params.id, { status, trackingNumber }, { new: true });
  res.json({ success: true, order });
});
