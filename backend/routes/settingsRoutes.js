const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getSettings);
router.put('/', protect, adminOnly, upload.single('qrImage'), updateSettings);

module.exports = router;
