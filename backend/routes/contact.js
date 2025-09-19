const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const contact = require('../controllers/contact');

const router = express.Router();

// Public submit
router.post('/', contact.submit);

// Admin list and answer
router.get('/', protect, authorize('admin'), contact.list);
router.put('/:id/answer', protect, authorize('admin'), contact.answer);

module.exports = router;


