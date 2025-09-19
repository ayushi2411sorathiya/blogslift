const User = require('../models/User');
const Blog = require('../models/Blog');
const Ebook = require('../models/Ebook');

// @desc    Search users by name or email
// @route   GET /api/search/users
// @access  Public
exports.searchUsers = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      });
    }

    const searchRegex = new RegExp(q.trim(), 'i');
    
    // Search in name and email fields
    const query = {
      $or: [
        { name: searchRegex },
        { email: searchRegex }
      ],
      // Only exclude inactive and deleted users
      status: { $nin: ['inactive', 'deleted'] }
    };

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get total count
    const total = await User.countDocuments(query);

    // Get users with pagination
    const users = await User.find(query)
        .select('name email profileImage createdAt status bio country city')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
    
    console.log('Search query:', JSON.stringify(query, null, 2));
    console.log('Found users:', users.length);
    if (users.length > 0) {
      console.log('First user status:', users[0].status);
    }

    // Calculate pagination info
    const totalPages = Math.ceil(total / limitNum);
    const hasNext = pageNum < totalPages;
    const hasPrev = pageNum > 1;

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        limit: limitNum
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get public profile of a user
// @route   GET /api/search/user/:id/profile
// @access  Private
exports.getUserPublicProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    console.log('Getting user profile for ID:', userId);

    const user = await User.findById(userId)
      .select('name email profileImage createdAt country city status bio')
      .lean();
    
    console.log('User found:', user ? 'Yes' : 'No');
    if (user) {
      console.log('User status:', user.status);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is active (default to active if status is not set)
    // Only block if status is explicitly set to inactive or deleted
    if (user.status && (user.status === 'inactive' || user.status === 'deleted')) {
      return res.status(404).json({
        success: false,
        message: 'User profile not available'
      });
    }

    // Get user's blog and ebook counts
    const [blogCount, ebookCount] = await Promise.all([
      Blog.countDocuments({ authorId: userId, status: 'published' }),
      Ebook.countDocuments({ authorId: userId, status: 'approved' })
    ]);

    res.status(200).json({
      success: true,
      data: {
        ...user,
        blogCount,
        ebookCount
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get public blogs of a user
// @route   GET /api/search/user/:id/blogs
// @access  Private
exports.getUserPublicBlogs = async (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 10 } = req.query;

    // Check if user exists and is active
    const user = await User.findById(userId).select('status');
    if (!user || (user.status && (user.status === 'inactive' || user.status === 'deleted'))) {
      return res.status(404).json({
        success: false,
        message: 'User not found or profile not available'
      });
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get published blogs only
    const query = {
      authorId: userId,
      status: 'published'
    };

    // Get total count
    const total = await Blog.countDocuments(query);

    // Get blogs with pagination
    const blogs = await Blog.find(query)
      .select('title description coverImage slug createdAt authorName authorImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limitNum);
    const hasNext = pageNum < totalPages;
    const hasPrev = pageNum > 1;

    res.status(200).json({
      success: true,
      data: blogs,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        limit: limitNum
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get public ebooks of a user
// @route   GET /api/search/user/:id/ebooks
// @access  Private
exports.getUserPublicEbooks = async (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 10 } = req.query;

    // Check if user exists and is active
    const user = await User.findById(userId).select('status');
    if (!user || (user.status && (user.status === 'inactive' || user.status === 'deleted'))) {
      return res.status(404).json({
        success: false,
        message: 'User not found or profile not available'
      });
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get approved ebooks only
    const query = {
      authorId: userId,
      status: 'approved'
    };

    // Get total count
    const total = await Ebook.countDocuments(query);

    // Get ebooks with pagination
    const ebooks = await Ebook.find(query)
      .select('title description coverImage price createdAt authorName authorImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limitNum);
    const hasNext = pageNum < totalPages;
    const hasPrev = pageNum > 1;

    res.status(200).json({
      success: true,
      data: ebooks,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        hasNext,
        hasPrev,
        limit: limitNum
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
