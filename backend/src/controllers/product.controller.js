import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, minRating, sort = '-createdAt', page = 1, limit = 20 } = req.query;
  const filter = { status: 'active' };
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (minPrice || maxPrice) filter.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
  if (minRating) filter.ratingAvg = { $gte: +minRating };

  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(+limit).populate('category', 'name slug'),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, items, total, page: +page, pages: Math.ceil(total / limit) });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'active' })
    .populate('category', 'name slug').populate('seller', 'storeName slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const seller = req.user.role === 'admin' ? req.body.seller : req.seller?._id;
  if (!seller) throw new ApiError(400, 'Seller is required');
  const product = await Product.create({ ...req.body, seller });
  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== 'admin') filter.seller = req.seller._id;
  const product = await Product.findOneAndUpdate(filter, req.body, { new: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== 'admin') filter.seller = req.seller._id;
  const product = await Product.findOneAndUpdate(filter, { status: 'archived' }, { new: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true });
});
