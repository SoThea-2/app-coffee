const StoreSettings = require('../models/StoreSettings');

const getOrCreateSettings = async () => {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({
      key: 'default',
      deliveryFee: Number(process.env.DELIVERY_FEE || 1.5),
    });
  }
  return settings;
};

const getSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({ settings });
  } catch (error) {
    next(error);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateSettings();

    const textFields = [
      'storeName',
      'tagline',
      'phone',
      'email',
      'address',
      'openingHours',
      'qrMerchantName',
      'qrPaymentInstructions',
    ];
    textFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        settings[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.deliveryFee !== undefined && req.body.deliveryFee !== '') {
      settings.deliveryFee = Math.max(0, Number(req.body.deliveryFee) || 0);
    }
    if (req.body.freeDeliveryThreshold !== undefined && req.body.freeDeliveryThreshold !== '') {
      settings.freeDeliveryThreshold = Math.max(0, Number(req.body.freeDeliveryThreshold) || 0);
    }
    if (req.body.estimatedPickupMinutes !== undefined && req.body.estimatedPickupMinutes !== '') {
      settings.estimatedPickupMinutes = Math.max(1, parseInt(req.body.estimatedPickupMinutes, 10) || 10);
    }
    if (req.body.enableCashPayment !== undefined) {
      settings.enableCashPayment = String(req.body.enableCashPayment) !== 'false';
    }
    if (req.body.enableQrPayment !== undefined) {
      settings.enableQrPayment = String(req.body.enableQrPayment) !== 'false';
    }

    if (req.file) {
      settings.qrImage = `/uploads/${req.file.filename}`;
    } else if (req.body.removeQrImage === 'true') {
      settings.qrImage = '';
    } else if (req.body.qrImage !== undefined) {
      settings.qrImage = String(req.body.qrImage).trim();
    }

    await settings.save();
    res.json({ settings, message: 'Store settings saved.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSettings, updateSettings, getOrCreateSettings };
