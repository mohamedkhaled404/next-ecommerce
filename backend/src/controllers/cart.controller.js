import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const getOrCreateCart = async (req) => {
  const key = req.user ? { user: req.user.sub } : { guestId: req.headers['x-guest-id'] };
  if (!key.user && !key.guestId) throw new ApiError(400, 'Missing guest id');
  let cart = await Cart.findOne(key);
  if (!cart) cart = await Cart.create(key);
  return cart;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await (await getOrCreateCart(req)).populate('items.product');
  res.json({ success: true, cart });
});

export const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') throw new ApiError(404, 'Product unavailable');
  if (product.stock < quantity) throw new ApiError(400, 'Insufficient stock');
  const cart = await getOrCreateCart(req);
  const existing = cart.items.find(i => i.product.toString() === productId);
  if (existing) existing.quantity += quantity;
  else cart.items.push({ product: productId, quantity, price: product.price });
  await cart.save();
  res.json({ success: true, cart });
});

export const updateItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req);
  const item = cart.items.find(i => i.product.toString() === req.params.productId);
  if (!item) throw new ApiError(404, 'Item not in cart');
  if (quantity <= 0) cart.items = cart.items.filter(i => i !== item);
  else item.quantity = quantity;
  await cart.save();
  res.json({ success: true, cart });
});

export const removeItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json({ success: true, cart });
});
