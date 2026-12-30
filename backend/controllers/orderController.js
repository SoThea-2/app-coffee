const Order = require('../models/Order');
const Product = require('../models/Product');
const Discount = require('../models/Discount');
const { getOrCreateSettings } = require('./settingsController');

const roundCurrency = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const generateOrderNumber = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-${y}${m}${d}-${rand}`;
};

const createOrder = async (req, res, next) => {
  try {
    const {
      items, customerInfo, fulfillmentType = 'pickup', deliveryAddress = '',
      paymentMethod = 'cash', discountCode = '', notes = '',
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty. Add at least one item to place an order.');
    }
    if (fulfillmentType === 'delivery' && (!deliveryAddress || !deliveryAddress.trim())) {
      res.status(400);
      throw new Error('Delivery address is required for delivery orders.');
    }

    const orderItems = [];
    let subtotal = 0;

    for (const rawItem of items) {
      const product = await Product.findById(rawItem.productId || rawItem.product);
      if (!product) {
        res.status(404);
        throw new Error('A product in your cart is no longer available.');
      }
      if (!product.isAvailable) {
        res.status(400);
        throw new Error(`"${product.name}" is currently sold out.`);
      }
      const quantity = Math.max(1, parseInt(rawItem.quantity, 10) || 1);
      const sizeName = ['Small', 'Medium', 'Large'].includes(rawItem.size) ? rawItem.size : 'Medium';
      const matchedSize = (product.sizes || []).find((s) => s.name === sizeName);
      const unitPrice = roundCurrency(product.price + (matchedSize ? matchedSize.priceOffset : 0));
      const lineTotal = roundCurrency(unitPrice * quantity);
      subtotal = roundCurrency(subtotal + lineTotal);
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        size: sizeName,
        sugarLevel: product.supportsSugar ? rawItem.sugarLevel || '100%' : 'N/A',
        iceLevel: product.supportsIce ? rawItem.iceLevel || 'Normal' : 'N/A',
        quantity,
        unitPrice,
        lineTotal,
      });
    }

    let discountAmount = 0;
    let appliedCode = '';
    let discountRef = null;
    if (discountCode && discountCode.trim()) {
      const discount = await Discount.findOne({ code: discountCode.toUpperCase().trim() });
      if (!discount) {
        res.status(400);
        throw new Error(`Promo code "${discountCode}" was not found.`);
      }
      const calc = discount.calculateDiscount(subtotal);
      if (!calc.valid) {
        res.status(400);
        throw new Error(calc.reason);
      }
      discountAmount = calc.amount;
      appliedCode = discount.code;
      discountRef = discount._id;
      discount.usedCount += 1;
      await discount.save();
    }

    const settings = await getOrCreateSettings();
    const chosenPayment = paymentMethod === 'qr' ? 'qr' : 'cash';
    if (chosenPayment === 'qr' && !settings.enableQrPayment) {
      res.status(400);
      throw new Error('QR payment is currently unavailable. Please choose cash.');
    }
    if (chosenPayment === 'cash' && !settings.enableCashPayment) {
      res.status(400);
      throw new Error('Cash payment is currently unavailable. Please choose QR payment.');
    }

    const baseDeliveryFee = Number(settings.deliveryFee ?? process.env.DELIVERY_FEE ?? 1.5);
    const qualifiesFreeDelivery =
      settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold;
    const deliveryFee =
      fulfillmentType === 'delivery'
        ? qualifiesFreeDelivery
          ? 0
          : roundCurrency(baseDeliveryFee)
        : 0;
    const total = roundCurrency(Math.max(0, subtotal - discountAmount + deliveryFee));

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      customerInfo: {
        name: (customerInfo?.name || req.user.name).trim(),
        phone: (customerInfo?.phone || req.user.phone).trim(),
        email: (customerInfo?.email || req.user.email || '').trim(),
      },
      fulfillmentType,
      deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : '',
      paymentMethod: chosenPayment,
      // Payment stays pending until verified by the cafe staff
      paymentStatus: 'pending',
      subtotal,
      discountCode: appliedCode,
      discountRef,
      discountAmount,
      deliveryFee,
      total,
      status: 'Pending',
      notes: notes ? notes.trim() : '',
      statusHistory: [{ status: 'Pending', note: 'Order placed by customer.', updatedAt: new Date() }],
    });

    res.status(201).json({ order });
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'customerInfo.name': regex },
        { 'customerInfo.phone': regex },
      ];
    }
    const orders = await Order.find(filter).populate('user', 'name email phone').sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }
    const isOwner = String(order.user?._id || order.user) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You do not have permission to view this order.');
    }
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }
    const { status, paymentStatus, note } = req.body;
    const allowed = Order.ORDER_STATUSES;
    if (status) {
      if (!allowed.includes(status)) {
        res.status(400);
        throw new Error(`Invalid status. Must be one of: ${allowed.join(', ')}`);
      }
      if (order.status !== status) {
        order.status = status;
        order.statusHistory.push({
          status,
          note: note || `Status updated to ${status}.`,
          updatedAt: new Date(),
        });
      }
      if (status === 'Completed' && order.paymentMethod === 'cash') {
        order.paymentStatus = 'paid';
      }
    }
    if (paymentStatus && ['pending', 'paid'].includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }
    await order.save();
    await order.populate('user', 'name email phone');
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

const getSalesReport = async (req, res, next) => {
  try {
    const days = Math.min(365, Math.max(1, parseInt(req.query.days, 10) || 30));
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const matchStage = { createdAt: { $gte: startDate }, status: { $ne: 'Cancelled' } };
    const [dailySales, topProducts, summaryAgg, statusBreakdown] = await Promise.all([
      Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: matchStage },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            image: { $first: '$items.image' },
            quantitySold: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.lineTotal' },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 10 },
      ]),
      Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            totalOrders: { $sum: 1 },
            totalDiscount: { $sum: '$discountAmount' },
            avgOrderValue: { $avg: '$total' },
          },
        },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const summary = summaryAgg[0] || { totalRevenue: 0, totalOrders: 0, totalDiscount: 0, avgOrderValue: 0 };
    res.json({
      days,
      summary: {
        totalRevenue: roundCurrency(summary.totalRevenue),
        totalOrders: summary.totalOrders,
        totalDiscount: roundCurrency(summary.totalDiscount),
        avgOrderValue: roundCurrency(summary.avgOrderValue),
      },
      dailySales: dailySales.map((d) => ({ date: d._id, revenue: roundCurrency(d.revenue), orders: d.orders })),
      topProducts: topProducts.map((p) => ({ ...p, revenue: roundCurrency(p.revenue) })),
      statusBreakdown,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getMyOrders, getOrders, getOrderById, updateOrderStatus, getSalesReport };
