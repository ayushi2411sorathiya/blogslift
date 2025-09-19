
const express = require('express');
const {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  archiveBlog,
  unarchiveBlog,
  likeBlog,
  getBlogComments,
  getUserBlogs,
  getUserLikedBlogs
} = require('../controllers/blogs');
const { addComment } = require('../controllers/comments');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getBlogs);
router.get('/:id', getBlog);
router.get('/:id/comments', getBlogComments);

// Protected routes
router.get('/user/blogs', protect, getUserBlogs);
router.get('/user/liked', protect, getUserLikedBlogs);
router.post('/', protect, createBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.put('/:id/archive', protect, archiveBlog);
router.put('/:id/unarchive', protect, unarchiveBlog);
router.put('/:id/like', protect, likeBlog);
router.post('/:blogId/comments', protect, addComment);

module.exports = router;
