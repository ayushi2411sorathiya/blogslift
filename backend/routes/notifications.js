const express = require('express');
const {
  getNotifications,
  getUserNotifications,
  createNotification,
  updateNotification,
  deleteNotification,
  markAsRead,
  markAllAsRead,
  getNotificationStats,
  getNotificationsByType,
  getUnreadCount
} = require('../controllers/notifications');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// User routes (no admin restriction, but require authentication)
router.use(protect);

router.route('/user')
  .get(getUserNotifications);

router.route('/unread-count')
  .get(getUnreadCount);

router.route('/read-all')
  .put(markAllAsRead);

router.route('/:id/read')
  .put(markAsRead);

// Admin routes (require admin authorization)
router.use(authorize('admin'));

router.route('/')
  .get(getNotifications)
  .post(createNotification);

router.route('/stats')
  .get(getNotificationStats);

router.route('/type/:type')
  .get(getNotificationsByType);

router.route('/:id')
  .put(updateNotification)
  .delete(deleteNotification);

module.exports = router; 