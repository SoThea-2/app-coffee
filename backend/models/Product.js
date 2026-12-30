const mongoose = require('mongoose');

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const sizeOptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ['Small', 'Medium', 'Large'],
      required: true,
    },
    priceOffset: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [80, 'Product name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    image: {
      type: String,
      default: '',
    },
    sizes: {
      type: [sizeOptionSchema],
      default: [
        { name: 'Small', priceOffset: 0 },
        { name: 'Medium', priceOffset: 0.75 },
        { name: 'Large', priceOffset: 1.5 },
      ],
    },
    supportsSugar: { type: Boolean, default: true },
    supportsIce: { type: Boolean, default: true },
    isPopular: { type: Boolean, default: false, index: true },
    isRecommended: { type: Boolean, default: false, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    rating: { type: Number, min: 0, max: 5, default: 4.8 },
    reviewCount: { type: Number, min: 0, default: 0 },
    prepTime: { type: String, default: '4-6 min' },
    calories: { type: Number, min: 0, default: 180 },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.pre('validate', function setSlug(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name);
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
