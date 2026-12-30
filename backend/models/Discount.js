const mongoose = require('mongoose');

const discountSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Discount code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Code must be at least 3 characters'],
      maxlength: [24, 'Code cannot exceed 24 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [160, 'Description cannot exceed 160 characters'],
    },
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
      default: 'percentage',
    },
    value: {
      type: Number,
      required: [true, 'Discount value is required'],
      min: [0.01, 'Discount value must be greater than 0'],
    },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscountAmount: { type: Number, default: null, min: 0 },
    usageLimit: { type: Number, default: null, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

discountSchema.methods.calculateDiscount = function calculateDiscount(subtotal) {
  const now = new Date();
  if (!this.isActive) {
    return { valid: false, amount: 0, reason: 'This promo code is currently inactive.' };
  }
  if (this.startDate && now < this.startDate) {
    return { valid: false, amount: 0, reason: 'This promo code is not active yet.' };
  }
  if (this.endDate && now > this.endDate) {
    return { valid: false, amount: 0, reason: 'This promo code has expired.' };
  }
  if (this.usageLimit !== null && this.usedCount >= this.usageLimit) {
    return { valid: false, amount: 0, reason: 'This promo code has reached its usage limit.' };
  }
  if (subtotal < this.minOrderAmount) {
    return {
      valid: false,
      amount: 0,
      reason: `Minimum order of $${this.minOrderAmount.toFixed(2)} required for ${this.code}.`,
    };
  }

  let amount = 0;
  if (this.type === 'percentage') {
    amount = (subtotal * this.value) / 100;
    if (this.maxDiscountAmount !== null && amount > this.maxDiscountAmount) {
      amount = this.maxDiscountAmount;
    }
  } else {
    amount = this.value;
  }

  amount = Math.min(amount, subtotal);
  return { valid: true, amount: Math.round(amount * 100) / 100, reason: '' };
};

module.exports = mongoose.model('Discount', discountSchema);
