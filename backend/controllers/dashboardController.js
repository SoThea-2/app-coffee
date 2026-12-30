const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Discount = require('../models/Discount');

const roundCurrency = (val) => Math.round((Number(val) + Number.EPSILON) * 100) / 100;

const getStats = async (_req, res, next) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalOrders, totalCustomers, totalProducts, totalCategories, activeDiscounts,
      salesAgg, statusCounts, recentOrders, weeklySales, topProducts,
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Category.countDocuments(),
      Discount.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalSales: { $sum: '$total' }, avgOrderValue: { $avg: '$total' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6),
      Order.aggregate([
        { $match: { createdAt: { $gte: sevenDaysAgo }, status: { $ne: 'Cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            sales: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            image: { $first: '$items.image' },
            sold: { $sum: '$items.quantity' },
            revenue: { $sum: '$items.lineTotal' },
          },
        },
        { $sort: { sold: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const statusMap = Order.ORDER_STATUSES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});
    statusCounts.forEach((row) => { statusMap[row._id] = row.count; });

    const weeklyMap = weeklySales.reduce((acc, row) => {
      acc[row._id] = row;
      return acc;
    }, {});
    const salesChart = [];
    for (let i = 0; i < 7; i += 1) {
      const date = new Date(sevenDaysAgo);
      date.setDate(sevenDaysAgo.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      const label = date.toLocaleDateString('en-US', { weekday: 'short' });
      salesChart.push({
        date: key,
        label,
        sales: roundCurrency(weeklyMap[key]?.sales || 0),
        orders: weeklyMap[key]?.orders || 0,
      });
    }

    res.json({
      stats: {
        totalSales: roundCurrency(salesAgg[0]?.totalSales || 0),
        avgOrderValue: roundCurrency(salesAgg[0]?.avgOrderValue || 0),
        totalOrders,
        totalCustomers,
        totalProducts,
        totalCategories,
        activeDiscounts,
      },
      statusCounts: statusMap,
      salesChart,
      recentOrders,
      topProducts: topProducts.map((p) => ({ ...p, revenue: roundCurrency(p.revenue) })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats };
