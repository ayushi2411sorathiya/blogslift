const express = require('express');
const {
  searchUsers,
  getUserPublicProfile,
  getUserPublicBlogs,
  getUserPublicEbooks
} = require('../controllers/search');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public search routes (no authentication required)
router.get('/users', searchUsers);

// Protected routes for user public profiles
router.use(protect);

// Get public profile of a user
router.get('/user/:id/profile', getUserPublicProfile);

// Get public blogs of a user
router.get('/user/:id/blogs', getUserPublicBlogs);

// Get public ebooks of a user
router.get('/user/:id/ebooks', getUserPublicEbooks);

module.exports = router;
