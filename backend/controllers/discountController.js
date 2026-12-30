const Discount = require('../models/Discount');

const getDiscounts = async (_req, res, next) => {
  try {
    const discounts = await Discount.find().sort({ createdAt: -1 });
    res.json({ discounts });
  } catch (error) {
    next(error);
  }
};

const getActiveDiscounts = async (_req, res, next) => {
  try {
    const now = new Date();
    const discounts = await Discount.find({
      isActive: true,
      $or: [{ endDate: null }, { endDate: { $gte: now } }],
    })
      .sort({ createdAt: -1 })
      .select('code description type value minOrderAmount maxDiscountAmount endDate');
    res.json({ discounts });
  } catch (error) {
    next(error);
  }
};

const validateDiscount = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code || !code.trim()) {
      res.status(400);
      throw new Error('Please enter a promo code.');
    }
    const discount = await Discount.findOne({ code: code.toUpperCase().trim() });
    if (!discount) {
      res.status(404);
      throw new Error('Promo code not found.');
    }
    const result = discount.calculateDiscount(Number(subtotal) || 0);
    if (!result.valid) {
      res.status(400);
      throw new Error(result.reason);
    }
    res.json({
      discount: {
        _id: discount._id,
        code: discount.code,
        description: discount.description,
        type: discount.type,
        value: discount.value,
        minOrderAmount: discount.minOrderAmount,
        maxDiscountAmount: discount.maxDiscountAmount,
      },
      discountAmount: result.amount,
    });
  } catch (error) {
    next(error);
  }
};

const createDiscount = async (req, res, next) => {
  try {
    const {
      code, description, type, value, minOrderAmount, maxDiscountAmount,
      usageLimit, startDate, endDate, isActive,
    } = req.body;
    if (!code || !description || value === undefined) {
      res.status(400);
      throw new Error('Code, description, and value are required.');
    }
    const discount = await Discount.create({
      code: code.toUpperCase().trim(),
      description: description.trim(),
      type: type === 'fixed' ? 'fixed' : 'percentage',
      value: Number(value),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscountAmount:
        maxDiscountAmount === '' || maxDiscountAmount === null || maxDiscountAmount === undefined
          ? null : Number(maxDiscountAmount),
      usageLimit:
        usageLimit === '' || usageLimit === null || usageLimit === undefined
          ? null : Number(usageLimit),
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });
    res.status(201).json({ discount });
  } catch (error) {
    next(error);
  }
};

const updateDiscount = async (req, res, next) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) {
      res.status(404);
      throw new Error('Discount not found.');
    }
    const fields = [
      'code', 'description', 'type', 'value', 'minOrderAmount',
      'maxDiscountAmount', 'usageLimit', 'startDate', 'endDate', 'isActive',
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'code') discount.code = String(req.body.code).toUpperCase().trim();
        else if (field === 'description') discount.description = String(req.body.description).trim();
        else if (field === 'maxDiscountAmount' || field === 'usageLimit') {
          discount[field] =
            req.body[field] === '' || req.body[field] === null ? null : Number(req.body[field]);
        } else if (field === 'startDate' || field === 'endDate') {
          discount[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else if (field === 'value' || field === 'minOrderAmount') {
          discount[field] = Number(req.body[field]) || 0;
        } else {
          discount[field] = req.body[field];
        }
      }
    });
    await discount.save();
    res.json({ discount });
  } catch (error) {
    next(error);
  }
};

const deleteDiscount = async (req, res, next) => {
  try {
    const discount = await Discount.findById(req.params.id);
    if (!discount) {
      res.status(404);
      throw new Error('Discount not found.');
    }
    await discount.deleteOne();
    res.json({ message: 'Discount deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDiscounts, getActiveDiscounts, validateDiscount, createDiscount, updateDiscount, deleteDiscount,
};
