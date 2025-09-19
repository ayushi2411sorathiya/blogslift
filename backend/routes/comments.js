
const express = require('express');
const {
  getComments,
  getComment,
  updateComment,
  deleteComment,
  reportComment,
  getUserComments
} = require('../controllers/comments');
const { protect, authorize } = require('../middleware/auth');
const { checkGuestComments } = require('../middleware/security');

const router = express.Router();

// Admin only routes
router.get('/', protect, authorize('admin'), getComments);

// User routes
router.get('/user', protect, getUserComments);

// Protected routes
router.route('/:id')
  .get(checkGuestComments, getComment)
  .put(protect, updateComment)
  .delete(protect, deleteComment);

// Report comment
router.post('/:id/report', protect, reportComment);

module.exports = router;
