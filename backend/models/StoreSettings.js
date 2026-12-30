const mongoose = require('mongoose');

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default',
    },
    storeName: {
      type: String,
      trim: true,
      default: 'Brew & Bean',
      maxlength: 80,
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Artisan Coffee',
      maxlength: 80,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
      maxlength: 30,
    },
    email: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    address: {
      type: String,
      trim: true,
      default: 'Visit our coffee counter for pickup',
      maxlength: 240,
    },
    openingHours: {
      type: String,
      trim: true,
      default: 'Daily 7:00 AM – 8:00 PM',
      maxlength: 120,
    },
    deliveryFee: {
      type: Number,
      default: 1.5,
      min: 0,
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 0,
      min: 0,
    },
    enableCashPayment: {
      type: Boolean,
      default: true,
    },
    enableQrPayment: {
      type: Boolean,
      default: true,
    },
    qrMerchantName: {
      type: String,
      trim: true,
      default: 'Brew & Bean Cafe',
      maxlength: 100,
    },
    qrPaymentInstructions: {
      type: String,
      trim: true,
      default: 'Scan with your mobile banking app, complete the transfer, and place your order. Our barista will verify payment upon confirmation.',
      maxlength: 300,
    },
    qrImage: {
      type: String,
      default: '',
    },
    estimatedPickupMinutes: {
      type: Number,
      default: 10,
      min: 1,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StoreSettings', storeSettingsSchema);
