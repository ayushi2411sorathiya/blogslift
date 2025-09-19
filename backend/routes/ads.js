
const express = require('express');
const {
  getAds,
  getAd,
  createAd,
  updateAd,
  deleteAd
} = require('../controllers/ads');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getAds);

// Admin only routes
router.get('/:id', protect, authorize('admin'), getAd);
router.post('/', protect, authorize('admin'), createAd);
router.put('/:id', protect, authorize('admin'), updateAd);
router.delete('/:id', protect, authorize('admin'), deleteAd);

module.exports = router;
