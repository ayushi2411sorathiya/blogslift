
const express = require('express');
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  sendNotificationToUser,
  getUserBlogs,
  getUserEbooks,
  getUserComments,
  grantCoins,
  getUserTransactions,
  getUserDetails
} = require('../controllers/users');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Protect all routes
router.use(protect);
router.use(authorize('admin'));

router.route('/')
  .get(getUsers)
  .post(createUser);

router.route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

router.put('/:id/status', toggleUserStatus);
router.post('/:id/notify', sendNotificationToUser);
router.get('/:id/blogs', getUserBlogs);
router.get('/:id/ebooks', getUserEbooks);
router.get('/:id/comments', getUserComments);
router.post('/:id/grant-coins', grantCoins);
router.get('/:id/transactions', getUserTransactions);
router.get('/:id/details', getUserDetails);

module.exports = router;
