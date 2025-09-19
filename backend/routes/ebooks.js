
const express = require('express');
const {
  getEbooks,
  getEbook,
  createEbook,
  updateEbook,
  deleteEbook,
  updateEbookStatus,
  submitBuyRequest,
  getBuyRequests,
  approveBuyRequest,
  rejectBuyRequest,
  getMyPurchases,
  getPurchaseStatus,
  servePDF,
  viewPDF
} = require('../controllers/ebooks');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Test route to verify routing is working
router.get('/test', (req, res) => {
  res.json({ message: 'Ebook routes are working!' });
});

// Test route to verify parameterized routes are working
router.get('/test/:id', (req, res) => {
  res.json({ 
    message: 'Parameterized route working!', 
    id: req.params.id,
    url: req.url,
    method: req.method
  });
});

// Public routes
router.get('/', getEbooks);

// Specific routes (must come before parameterized routes)
router.get('/my-purchases', protect, getMyPurchases);
router.post('/', protect, createEbook);

// Admin routes (specific)
router.put('/buy-requests/:requestId/approve', protect, authorize('admin'), approveBuyRequest);
router.put('/buy-requests/:requestId/reject', protect, authorize('admin'), rejectBuyRequest);

// Parameterized routes (must come after specific routes)
router.get('/:id', getEbook);
router.put('/:id', protect, updateEbook);
router.delete('/:id', protect, deleteEbook);
router.post('/:id/buy-request', protect, submitBuyRequest);
router.get('/:id/purchase-status', protect, getPurchaseStatus);
router.get('/:id/pdf', protect, servePDF);
router.get('/:id/view', protect, viewPDF);

// Admin routes (parameterized)
router.put('/:id/status', protect, authorize('admin'), updateEbookStatus);
router.get('/:id/buy-requests', protect, authorize('admin'), getBuyRequests);

module.exports = router;
