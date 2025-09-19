
const Comment = require('../models/Comment');
const Blog = require('../models/Blog');
const { commentAdded } = require('../utils/notificationService');

// @desc    Get all comments
// @route   GET /api/comments
// @access  Private/Admin
exports.getComments = async (req, res) => {
  try {
    let query;
    
    // Copy req.query
    const reqQuery = { ...req.query };
    
    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    
    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);
    
    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    
    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    // Finding resource
    query = Comment.find(JSON.parse(queryStr)).populate('blogId', 'title slug');
    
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
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Comment.countDocuments();
    
    query = query.skip(startIndex).limit(limit);
    
    // Execute query
    const comments = await query;
    
    // Transform comments to include blog title
    const transformedComments = comments.map(comment => {
      const commentObj = comment.toObject();
      if (commentObj.blogId) {
        commentObj.blogTitle = commentObj.blogId.title;
        commentObj.blogSlug = commentObj.blogId.slug;
      }
      return commentObj;
    });
    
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
      count: transformedComments.length,
      pagination,
      data: transformedComments
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single comment
// @route   GET /api/comments/:id
// @access  Private/Admin
exports.getComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('blogId', 'title slug');
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: `Comment not found with id of ${req.params.id}`
      });
    }
    
    res.status(200).json({
      success: true,
      data: comment
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Add comment
// @route   POST /api/blogs/:blogId/comments
// @access  Private
exports.addComment = async (req, res) => {
  try {
    req.body.blogId = req.params.blogId;
    req.body.userId = req.user.id;
    req.body.userName = req.user.name;
    req.body.userImage = req.user.profileImage;
    
    // Check if blog exists
    const blog = await Blog.findById(req.params.blogId);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.blogId}`
      });
    }
    
    const comment = await Comment.create(req.body);
    
    // Send notification to all users about new comment
    try {
      await commentAdded(comment, blog.title, req.user.id);
    } catch (error) {
      console.error('Failed to send comment notification:', error);
    }
    
    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
exports.updateComment = async (req, res) => {
  try {
    let comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: `Comment not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is comment owner or admin
    if (comment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: `User ${req.user.id} is not authorized to update this comment`
      });
    }
    
    comment = await Comment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      data: comment
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: `Comment not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is comment owner or admin
    if (comment.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: `User ${req.user.id} is not authorized to delete this comment`
      });
    }
    
    // Updated to use deleteOne instead of remove
    await comment.deleteOne();
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Report comment
// @route   POST /api/comments/:id/report
// @access  Private
exports.reportComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: `Comment not found with id of ${req.params.id}`
      });
    }
    
    // Check if user already reported this comment
    if (comment.reportedBy && comment.reportedBy.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this comment'
      });
    }
    
    comment.reported = true;
    comment.reportReason = req.body.reason;
    comment.reportedBy = req.user.id;
    comment.reportedAt = Date.now();
    
    await comment.save();
    
    res.status(200).json({
      success: true,
      data: comment
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user's comments
// @route   GET /api/comments/user
// @access  Private
exports.getUserComments = async (req, res) => {
  try {
    const comments = await Comment.find({ userId: req.user.id })
      .populate('blogId', 'title slug')
      .sort('-createdAt');
    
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
