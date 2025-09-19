
const User = require('../models/User');
const Blog = require('../models/Blog');
const Ebook = require('../models/Ebook');
const Comment = require('../models/Comment');
const CoinTransaction = require('../models/CoinTransaction');
const { coinsGranted } = require('../utils/notificationService');

// @desc    Get all users with pagination and filters
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    let query;
    
    // Copy req.query
    const reqQuery = { ...req.query };
    
    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'search', 'role', 'status'];
    
    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);
    
    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    
    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    // Finding resource
    query = User.find(JSON.parse(queryStr));
    
    // Search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      });
    }
    
    // Role filter
    if (req.query.role && req.query.role !== 'all') {
      query = query.find({ role: req.query.role });
    }
    
    // Status filter (active/inactive/deleted)
    if (req.query.status && req.query.status !== 'all') {
      query = query.find({ status: req.query.status });
    }
    
    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }
    
    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    // Get total count of filtered results
    const totalQuery = User.find(JSON.parse(queryStr));
    
    // Apply search filter to count query
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      totalQuery.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex }
        ]
      });
    }
    
    // Apply role filter to count query
    if (req.query.role && req.query.role !== 'all') {
      totalQuery.find({ role: req.query.role });
    }
    
    // Apply status filter to count query
    if (req.query.status && req.query.status !== 'all') {
      totalQuery.find({ status: req.query.status });
    }
    
    const total = await totalQuery.countDocuments();
    
    query = query.skip(startIndex).limit(limit);
    
    // Execute query
    const users = await query;
    
    // Get additional data for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const [blogCount, ebookCount, commentCount] = await Promise.all([
          Blog.countDocuments({ authorId: user._id }),
          Ebook.countDocuments({ authorId: user._id }),
          Comment.countDocuments({ userId: user._id })
        ]);
        
        return {
          ...user.toObject(),
          blogCount,
          ebookCount,
          commentCount
        };
      })
    );
    
    // Pagination result
    const pagination = {};
    
    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }
    
    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }
    
    res.status(200).json({
      success: true,
      count: total,
      pagination,
      data: usersWithStats
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${req.params.id}`
      });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    
    res.status(201).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id or PUT /api/user-profile/profile
// @access  Private
exports.updateUser = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    // Check if user is updating their own profile or is admin
    if (req.params.id && req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }
    
    let user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${userId}`
      });
    }
    
    // Update user data
    const updateData = { ...req.body };
    // Prevent email change here; keep immutable from profile UI
    if (updateData.email) delete updateData.email;
    
    // If updating profile image, handle the upload
    if (req.file) {
      updateData.profileImage = req.file.filename;
      
      // Update all blogs by this user with the new profile image
      await Blog.updateMany(
        { authorId: userId },
        { authorImage: req.file.filename }
      );
      
      // Update all comments by this user with the new profile image
      await Comment.updateMany(
        { userId: userId },
        { userImage: req.file.filename }
      );
    }
    
    user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${req.params.id}`
      });
    }
    
    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }
    
    // Set status to deleted instead of removing the user
    user.status = 'deleted';
    user.deletedAt = new Date();
    user.deletedBy = req.user.id;
    user.deleteReason = req.body?.reason || user.deleteReason || null;
    await user.save();

    // Create admin notification with reason
    try {
      const Notification = require('../models/Notification');
      await Notification.create({
        title: 'User Account Deleted',
        message: `User ${user.name} (${user.email}) marked as deleted.${user.deleteReason ? ' Reason: ' + user.deleteReason : ''}`,
        type: 'warning',
        priority: 'high',
        targetAudience: 'admins',
        createdBy: req.user.id
      });
    } catch (e) {
      console.error('Failed to create deletion notification:', e);
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Self delete account
// @route   DELETE /api/user-profile/account
// @access  Private
exports.deleteOwnAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Set status to deleted
    user.status = 'deleted';
    user.deletedAt = new Date();
    user.deletedBy = req.user.id;
    user.deleteReason = req.body?.reason || user.deleteReason || null;
    // bump tokenVersion to invalidate sessions
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // Notify admins
    try {
      const Notification = require('../models/Notification');
      await Notification.create({
        title: 'User Self-Deletion',
        message: `User ${user.name} (${user.email}) deleted their account.${user.deleteReason ? ' Reason: ' + user.deleteReason : ''}`,
        type: 'warning',
        priority: 'urgent',
        targetAudience: 'admins',
        createdBy: req.user.id
      });
    } catch (e) {
      console.error('Failed to create self-deletion notification:', e);
    }
    
    res.status(200).json({
      success: true,
      message: 'Your account has been deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Toggle user status (active/inactive/deleted)
// @route   PUT /api/users/:id/status
// @access  Private/Admin
exports.toggleUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'inactive', 'deleted'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "active", "inactive", or "deleted"'
      });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${req.params.id}`
      });
    }
    
    // Prevent admin from deactivating/deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot modify your own account status'
      });
    }
    
    user.status = status;
    await user.save();
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Send notification to user
// @route   POST /api/users/:id/notify
// @access  Private/Admin
exports.sendNotificationToUser = async (req, res) => {
  try {
    const { message, type = 'admin' } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Notification message is required'
      });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${req.params.id}`
      });
    }
    
    // Create notification for the user
    const Notification = require('../models/Notification');
    const notification = await Notification.create({
      userId: user._id,
      title: 'Admin Notification',
      message: message.trim(),
      type: type,
      isRead: false
    });
    
    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user blogs
// @route   GET /api/users/:id/blogs or GET /api/user-profile/blogs
// @access  Private
exports.getUserBlogs = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    // Check if user is accessing their own data or is admin
    if (req.params.id && req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }
    
    let query = { authorId: userId };
    
    // Filter by status if provided
    if (req.query.status) {
      query.status = req.query.status;
    }
    
    const blogs = await Blog.find(query);
    
    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user ebooks
// @route   GET /api/users/:id/ebooks or GET /api/user-profile/ebooks
// @access  Private
exports.getUserEbooks = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    // Check if user is accessing their own data or is admin
    if (req.params.id && req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }
    
    const ebooks = await Ebook.find({ authorId: userId });
    
    res.status(200).json({
      success: true,
      count: ebooks.length,
      data: ebooks
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user comments
// @route   GET /api/users/:id/comments or GET /api/user-profile/comments
// @access  Private
exports.getUserComments = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    // Check if user is accessing their own data or is admin
    if (req.params.id && req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }
    
    const comments = await Comment.find({ userId: userId });
    
    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Grant coins to user
// @route   POST /api/users/:id/grant-coins
// @access  Private/Admin
exports.grantCoins = async (req, res) => {
  try {
    const { amount, reason } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid amount'
      });
    }
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${req.params.id}`
      });
    }
    
    // Update user's coin balance
    user.coins += amount;
    await user.save();
    
    // Create transaction record
    await CoinTransaction.create({
      userId: user._id,
      userName: user.name,
      userImage: user.profileImage,
      type: 'admin-grant',
      amount,
      balance: user.coins,
      description: reason || 'Admin coin grant',
      reference: `admin-grant-${Date.now()}`
    });
    
    // Send notification to user about coins granted
    try {
      await coinsGranted(user._id, amount, reason, req.user.id);
    } catch (error) {
      console.error('Failed to send coin grant notification:', error);
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user transactions
// @route   GET /api/users/:id/transactions or GET /api/user-profile/transactions
// @access  Private
exports.getUserTransactions = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    // Check if user is accessing their own data or is admin
    if (req.params.id && req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }
    
    const transactions = await CoinTransaction.find({ userId: userId });
    
    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user detailed information
// @route   GET /api/users/:id/details or GET /api/user-profile/details
// @access  Private
exports.getUserDetails = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    
    // Check if user is accessing their own data or is admin
    if (req.params.id && req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User not found with id of ${userId}`
      });
    }
    
    // Get user's blogs, ebooks, comments, and transactions
    const [blogs, ebooks, comments, transactions] = await Promise.all([
      Blog.find({ authorId: userId }).select('title createdAt'),
      Ebook.find({ authorId: userId }).select('title price status createdAt'),
      Comment.find({ userId: userId }).select('content blogId createdAt').populate('blogId', 'title'),
      CoinTransaction.find({ userId: userId }).sort('-createdAt').limit(10)
    ]);
    
    const userDetails = {
      ...user.toObject(),
      blogs,
      ebooks,
      comments,
      recentTransactions: transactions
    };
    
    res.status(200).json({
      success: true,
      data: userDetails
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
