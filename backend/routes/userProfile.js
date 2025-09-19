const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  getUserBlogs,
  getUserEbooks,
  getUserComments,
  getUserTransactions,
  getUserDetails,
  updateUser,
  deleteOwnAccount
} = require('../controllers/users');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Configure multer for profile image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Protect all routes (no admin requirement)
router.use(protect);

// User can access their own data
router.get('/blogs', getUserBlogs);
router.get('/ebooks', getUserEbooks);
router.get('/comments', getUserComments);
router.get('/transactions', getUserTransactions);
router.get('/details', getUserDetails);
router.put('/profile', upload.single('profileImage'), updateUser);
router.delete('/account', deleteOwnAccount);

module.exports = router; 