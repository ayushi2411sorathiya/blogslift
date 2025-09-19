const express = require('express');
const { getOverview } = require('../controllers/admin');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Admin-only routes
router.use(protect);
router.get('/overview', getOverview);

module.exports = router;


