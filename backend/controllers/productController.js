const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');

const parseBoolean = (val, fallback) => {
  if (val === undefined || val === null || val === '') return fallback;
  return val === true || val === 'true' || val === '1';
};

const parseSizes = (rawSizes) => {
  const defaults = [
    { name: 'Small', priceOffset: 0 },
    { name: 'Medium', priceOffset: 0.75 },
    { name: 'Large', priceOffset: 1.5 },
  ];
  if (!rawSizes) return defaults;
  if (typeof rawSizes === 'string') {
    try {
      return JSON.parse(rawSizes);
    } catch {
      return defaults;
    }
  }
  return rawSizes;
};

const parseTags = (rawTags) => {
  if (!rawTags) return [];
  if (Array.isArray(rawTags)) return rawTags.map((t) => String(t).trim()).filter(Boolean);
  return String(rawTags).split(',').map((t) => t.trim()).filter(Boolean);
};

const getProducts = async (req, res, next) => {
  try {
    const { category, search, popular, recommended, available, sort } = req.query;
    const filter = {};
    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const matchedCat = await Category.findOne({
          $or: [{ slug: category.toLowerCase() }, { name: new RegExp(`^${category}$`, 'i') }],
        });
        if (!matchedCat) return res.json({ products: [] });
        filter.category = matchedCat._id;
      }
    }
    if (popular === 'true') filter.isPopular = true;
    if (recommended === 'true') filter.isRecommended = true;
    if (available === 'true') filter.isAvailable = true;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { tags: regex }];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'popular') sortObj = { isPopular: -1, rating: -1 };
    else if (sort === 'name') sortObj = { name: 1 };

    const products = await Product.find(filter).populate('category', 'name slug icon').sort(sortObj);
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug icon');
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name, description, price, category, image, sizes, supportsSugar, supportsIce,
      isPopular, isRecommended, isAvailable, prepTime, calories, tags, rating,
    } = req.body;

    if (!name || !description || price === undefined || !category) {
      res.status(400);
      throw new Error('Name, description, price, and category are required.');
    }
    const catExists = await Category.findById(category);
    if (!catExists) {
      res.status(400);
      throw new Error('Selected category does not exist.');
    }
    const imagePath = req.file ? `/uploads/${req.file.filename}` : image || '';
    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      image: imagePath,
      sizes: parseSizes(sizes),
      supportsSugar: parseBoolean(supportsSugar, true),
      supportsIce: parseBoolean(supportsIce, true),
      isPopular: parseBoolean(isPopular, false),
      isRecommended: parseBoolean(isRecommended, false),
      isAvailable: parseBoolean(isAvailable, true),
      prepTime: prepTime || '4-6 min',
      calories: calories !== undefined && calories !== '' ? Number(calories) : 180,
      tags: parseTags(tags),
      rating: rating !== undefined && rating !== '' ? Number(rating) : 4.8,
    });
    await product.populate('category', 'name slug icon');
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    const {
      name, description, price, category, image, sizes, supportsSugar, supportsIce,
      isPopular, isRecommended, isAvailable, prepTime, calories, tags, rating,
    } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (price !== undefined) product.price = Number(price);
    if (category !== undefined) {
      const catExists = await Category.findById(category);
      if (!catExists) {
        res.status(400);
        throw new Error('Selected category does not exist.');
      }
      product.category = category;
    }
    if (req.file) product.image = `/uploads/${req.file.filename}`;
    else if (image !== undefined) product.image = image;
    if (sizes !== undefined) product.sizes = parseSizes(sizes);
    if (supportsSugar !== undefined) product.supportsSugar = parseBoolean(supportsSugar, true);
    if (supportsIce !== undefined) product.supportsIce = parseBoolean(supportsIce, true);
    if (isPopular !== undefined) product.isPopular = parseBoolean(isPopular, false);
    if (isRecommended !== undefined) product.isRecommended = parseBoolean(isRecommended, false);
    if (isAvailable !== undefined) product.isAvailable = parseBoolean(isAvailable, true);
    if (prepTime !== undefined) product.prepTime = prepTime;
    if (calories !== undefined && calories !== '') product.calories = Number(calories);
    if (tags !== undefined) product.tags = parseTags(tags);
    if (rating !== undefined && rating !== '') product.rating = Number(rating);

    await product.save();
    await product.populate('category', 'name slug icon');
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    await product.deleteOne();
    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
