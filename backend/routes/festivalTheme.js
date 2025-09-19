const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getFestivalThemes,
  getActiveFestivalTheme,
  getFestivalTheme,
  createFestivalTheme,
  updateFestivalTheme,
  deleteFestivalTheme,
  toggleFestivalTheme
} = require('../controllers/festivalTheme');

// Public routes
router.get('/active', getActiveFestivalTheme);
router.get('/:id', getFestivalTheme);

// Protected routes (admin only)
router.use(protect, authorize('admin'));
router.route('/')
  .get(getFestivalThemes)
  .post(createFestivalTheme);

router.route('/:id')
  .put(updateFestivalTheme)
  .delete(deleteFestivalTheme);

router.put('/:id/toggle', toggleFestivalTheme);

module.exports = router;
