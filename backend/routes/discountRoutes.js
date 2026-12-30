const express = require('express');
const {
  getDiscounts, getActiveDiscounts, validateDiscount, createDiscount, updateDiscount, deleteDiscount,
} = require('../controllers/discountController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/active', getActiveDiscounts);
router.post('/validate', validateDiscount);
router.get('/', protect, adminOnly, getDiscounts);
router.post('/', protect, adminOnly, createDiscount);
router.put('/:id', protect, adminOnly, updateDiscount);
router.delete('/:id', protect, adminOnly, deleteDiscount);

module.exports = router;
