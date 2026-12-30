const express = require('express');
const { createOrder, getMyOrders, getOrders, getOrderById, updateOrderStatus, getSalesReport } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.get('/my-orders', getMyOrders);
router.get('/reports', adminOnly, getSalesReport);
router.post('/', createOrder);
router.get('/', adminOnly, getOrders);
router.get('/:id', getOrderById);
router.put('/:id', adminOnly, updateOrderStatus);

module.exports = router;
