
const express = require('express');
const {
  getTransactions,
  getMyTransactions,
  requestWithdrawal,
  logBlogShare,
  processTransaction,
  updateSettings,
  // packages
  listPackages,
  createPackage,
  updatePackage,
  deletePackage,
  // purchase requests
  createPurchaseRequest,
  listPurchaseRequests,
  processPurchaseRequest
} = require('../controllers/coins');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.get('/my-transactions', protect, getMyTransactions);
router.post('/withdraw', protect, requestWithdrawal);
router.post('/blog-share', protect, logBlogShare);
router.get('/packages', listPackages);
router.post('/purchase-requests', protect, createPurchaseRequest);

// Admin only routes
router.get('/transactions', protect, authorize('admin'), getTransactions);
router.put('/transactions/:id', protect, authorize('admin'), processTransaction);
router.put('/settings', protect, authorize('admin'), updateSettings);
router.post('/packages', protect, authorize('admin'), createPackage);
router.put('/packages/:id', protect, authorize('admin'), updatePackage);
router.delete('/packages/:id', protect, authorize('admin'), deletePackage);
router.get('/purchase-requests', protect, authorize('admin'), listPurchaseRequests);
router.put('/purchase-requests/:id', protect, authorize('admin'), processPurchaseRequest);

module.exports = router;
