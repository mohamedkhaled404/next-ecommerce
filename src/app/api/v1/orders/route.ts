import mongoose from 'mongoose';
import { connectDB } from '@/lib/db/connect';
import { Cart, Order, Product, PromoCode, type IProduct, type IPromoCode } from '@/lib/db/models';
import { jsonError, jsonOk, parseJson } from '@/lib/server/http';
import { ApiError } from '@/lib/server/ApiError';
import { getOptionalUser } from '@/lib/server/auth-request';
import { createPaymentIntent } from '@/lib/server/stripe';
import { sendOrderConfirmation } from '@/lib/server/email';
import { z } from 'zod';

const addressSchema = z.object({
  name: z.string().optional(),
  line1: z.string().optional(),
  line2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  zip: z.string().optional(),
  phone: z.string().optional(),
});

const itemSchema = z.object({
  productId: z.string().optional(),
  product: z.string().optional(),
  quantity: z.coerce.number().optional(),
  price: z.number().optional(),
  title: z.string().optional(),
});

const placeOrderSchema = z.object({
  email: z.string().email(),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(['stripe', 'paypal', 'cod']),
  promoCode: z.string().optional(),
  guestId: z.string().optional(),
  items: z.array(itemSchema).optional(),
});

function computeTotals(
  items: { price: number; quantity: number }[],
  promo: Pick<IPromoCode, 'type' | 'value'> | null,
) {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  let discount = 0;
  if (promo) discount = promo.type === 'percent' ? subtotal * (promo.value / 100) : promo.value;
  discount = Math.min(discount, subtotal);
  const shipping = subtotal > 50 ? 0 : 5;
  const tax = +(subtotal * 0.1).toFixed(2);
  const total = +(subtotal - discount + shipping + tax).toFixed(2);
  return { subtotal, discount, shipping, tax, total };
}

type CartWithLines = {
  items: Array<{ product: IProduct; quantity: number; price: number }>;
};

async function loadCheckoutItems(
  cart: CartWithLines | null,
  items: z.infer<typeof placeOrderSchema>['items'],
) {
  if (cart?.items?.length) {
    return cart.items.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      price: item.price,
    }));
  }
  if (!Array.isArray(items) || items.length === 0) return [];
  const productIds = items.map((item) => item.productId || item.product).filter(Boolean) as string[];
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' });
  const byId = new Map(products.map((product) => [product._id.toString(), product]));
  return items.map((item) => {
    const id = item.productId || item.product;
    const product = id ? byId.get(id) : undefined;
    if (!product) throw new ApiError(404, 'Product unavailable');
    return {
      product,
      quantity: Math.max(1, Number(item.quantity || 1)),
      price: product.price,
    };
  });
}

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = placeOrderSchema.parse(await parseJson(req));
    const user = getOptionalUser(req);
    const cartKey = user ? { user: user.sub } : { guestId: body.guestId };
    const cartDoc =
      cartKey.user || cartKey.guestId
        ? await Cart.findOne(cartKey).populate<{ items: Array<{ product: IProduct; quantity: number; price: number }> }>(
            'items.product',
          )
        : null;
    const checkoutItems = await loadCheckoutItems(cartDoc, body.items);
    if (!checkoutItems.length) throw new ApiError(400, 'Cart is empty');

    let promo: IPromoCode | null = null;
    if (body.promoCode) {
      const p = await PromoCode.findOne({ code: body.promoCode.toUpperCase(), active: true });
      if (p) {
        const now = new Date();
        if (p.startsAt && p.startsAt > now) throw new ApiError(400, 'Promo not active yet');
        if (p.expiresAt && p.expiresAt < now) throw new ApiError(400, 'Promo expired');
        if (p.maxRedemptions != null && p.usedCount >= p.maxRedemptions) throw new ApiError(400, 'Promo no longer available');
        const subtotalPreview = checkoutItems.reduce((s, i) => s + i.price * i.quantity, 0);
        if (subtotalPreview < (p.minSubtotal || 0)) throw new ApiError(400, 'Order subtotal below promo minimum');
        promo = p;
      }
    }

    const session = await mongoose.startSession();
    let order: InstanceType<typeof Order> | undefined;
    try {
      await session.withTransaction(async () => {
        for (const it of checkoutItems) {
          const p = await Product.findById(it.product._id).session(session);
          if (!p || p.stock < it.quantity) throw new ApiError(400, `Out of stock: ${p?.title ?? 'item'}`);
          p.stock -= it.quantity;
          await p.save({ session });
          it.product = p;
        }
        const totals = computeTotals(
          checkoutItems.map((i) => ({ price: i.price, quantity: i.quantity })),
          promo,
        );

        const [created] = await Order.create(
          [
            {
              user: user?.sub || null,
              email: body.email,
              items: checkoutItems.map((i) => ({
                product: i.product._id,
                seller: i.product.seller,
                title: i.product.title,
                image: i.product.images?.[0]?.url,
                price: i.price,
                quantity: i.quantity,
              })),
              shippingAddress: body.shippingAddress,
              paymentMethod: body.paymentMethod,
              promoCode: promo?._id,
              ...totals,
            },
          ],
          { session },
        );
        order = created;
        if (promo) await PromoCode.updateOne({ _id: promo._id }, { $inc: { usedCount: 1 } }, { session });
        if (cartDoc) await Cart.deleteOne({ _id: cartDoc._id }, { session });
      });
    } finally {
      session.endSession();
    }

    if (!order) throw new ApiError(500, 'Order failed');

    let clientSecret: string | undefined;
    if (body.paymentMethod === 'stripe') {
      const intent = await createPaymentIntent(order.total, order.currency, { orderId: order._id.toString() });
      order.stripePaymentIntentId = intent.id;
      await order.save();
      clientSecret = intent.client_secret ?? undefined;
    } else if (body.paymentMethod === 'paypal') {
      order.paymentStatus = 'pending';
      await order.save();
    } else if (body.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
      order.status = 'confirmed';
      await order.save();
    }

    await sendOrderConfirmation(order.email, order);
    return jsonOk({ order, clientSecret }, 201);
  } catch (e) {
    return jsonError(e);
  }
}
