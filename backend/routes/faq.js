const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const faq = require('../controllers/faq');

const router = express.Router();

router.get('/', faq.list);
router.post('/', protect, authorize('admin'), faq.create);
router.put('/:id', protect, authorize('admin'), faq.update);
router.delete('/:id', protect, authorize('admin'), faq.remove);

module.exports = router;


