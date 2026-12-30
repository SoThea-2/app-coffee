const User = require('../models/User');
const Order = require('../models/Order');

const getUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const filter = {};
    if (role && ['customer', 'admin'].includes(role)) filter.role = role;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    const users = await User.find(filter).sort({ createdAt: -1 });
    const orderStats = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$total' } } },
    ]);
    const statMap = orderStats.reduce((acc, row) => {
      acc[String(row._id)] = {
        orderCount: row.orderCount,
        totalSpent: Math.round(row.totalSpent * 100) / 100,
      };
      return acc;
    }, {});
    const enriched = users.map((u) => ({
      ...u.toJSON(),
      orderCount: statMap[String(u._id)]?.orderCount || 0,
      totalSpent: statMap[String(u._id)]?.totalSpent || 0,
    }));
    res.json({ users: enriched });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ user, orders });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }
    const { name, phone, address, role, isActive } = req.body;
    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (address !== undefined) user.address = address.trim();
    if (role !== undefined && ['customer', 'admin'].includes(role)) user.role = role;
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    await user.save();
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      res.status(400);
      throw new Error('You cannot delete your own admin account.');
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }
    await user.deleteOne();
    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };
