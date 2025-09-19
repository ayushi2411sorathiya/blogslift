const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getQuizzes,
  getActiveQuizzes,
  getFeaturedQuizzes,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuizAnswer,
  getUserSubmissions,
  getQuizStats,
  toggleQuizStatus,
  toggleFeaturedStatus,
  getQuizSubmissions,
  selectWinners,
  getWinners,
  getQuizzesWithPendingWinners,
  updateQuizStats
} = require('../controllers/quiz');

// Public routes
router.get('/active', getActiveQuizzes);
router.get('/featured', getFeaturedQuizzes);
router.get('/:id', getQuiz);
router.get('/:id/winners', getWinners);

// User routes (authenticated users)
router.use(protect);
router.post('/:id/submit', submitQuizAnswer);
router.get('/user/submissions', getUserSubmissions);

// Admin routes
router.use(authorize('admin'));
router.route('/')
  .get(getQuizzes)
  .post(createQuiz);

router.route('/:id')
  .put(updateQuiz)
  .delete(deleteQuiz);

router.get('/stats/overview', getQuizStats);
router.put('/:id/toggle', toggleQuizStatus);
router.put('/:id/feature', toggleFeaturedStatus);

// Winner management routes
router.get('/pending-winners', getQuizzesWithPendingWinners);
router.get('/:id/submissions', getQuizSubmissions);
router.post('/:id/winners', selectWinners);
router.put('/:id/stats', updateQuizStats);

module.exports = router;
