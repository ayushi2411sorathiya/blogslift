
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const { blogCreated, commentAdded } = require('../utils/notificationService');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
exports.getBlogs = async (req, res) => {
  try {
    let query;
    
    // Copy req.query
    const reqQuery = { ...req.query };
    
    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'search', 'categoryId'];
    
    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);
    
    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    
    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    // Finding resource
    query = Blog.find(JSON.parse(queryStr));
    
    // Search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { content: searchRegex }
        ]
      });
    }
    
    // Category filter
    if (req.query.categoryId && req.query.categoryId !== 'all') {
      query = query.find({ categoryId: req.query.categoryId });
    }
    
    // Filter by status - only show published blogs by default
    if (!req.query.status) {
      query = query.find({ status: 'published' });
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
    const totalQuery = Blog.find(JSON.parse(queryStr));
    
    // Apply search filter to count query
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      totalQuery.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { content: searchRegex }
        ]
      });
    }
    
    // Apply category filter to count query
    if (req.query.categoryId && req.query.categoryId !== 'all') {
      totalQuery.find({ categoryId: req.query.categoryId });
    }
    
    // Apply status filter to count query
    if (!req.query.status) {
      totalQuery.find({ status: 'published' });
    }
    
    const total = await totalQuery.countDocuments();
    
    query = query.skip(startIndex).limit(limit);
    
    // Execute query
    const blogs = await query;
    
    // Get comment counts for each blog
    const blogsWithComments = await Promise.all(
      blogs.map(async (blog) => {
        const commentCount = await Comment.countDocuments({ blogId: blog._id });
        return {
          ...blog.toObject(),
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
      data: blogsWithComments
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public
exports.getBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.id}`
      });
    }
    
    // Get comment count for this blog
    const commentCount = await Comment.countDocuments({ blogId: blog._id });
    
    const blogWithComments = {
      ...blog.toObject(),
      commentCount
    };
    
    res.status(200).json({
      success: true,
      data: blogWithComments
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create new blog
// @route   POST /api/blogs
// @access  Private
exports.createBlog = async (req, res) => {
  try {
    // Add user to req.body
    req.body.authorId = req.user.id;
    req.body.authorName = req.user.name;
    req.body.authorImage = req.user.profileImage;
    
    // Content length validation
    const content = (req.body.content || '').toString();
    const CONTENT_MIN = 100;
    const CONTENT_MAX = 10000;
    if (content.length < CONTENT_MIN) {
      return res.status(400).json({ success: false, message: `Content must be at least ${CONTENT_MIN} characters` });
    }
    if (content.length > CONTENT_MAX) {
      return res.status(400).json({ success: false, message: `Content cannot exceed ${CONTENT_MAX} characters` });
    }
    
    const blog = await Blog.create(req.body);
    
    // Send notification to all users about new blog
    try {
      await blogCreated(blog, req.user.id);
    } catch (error) {
      console.error('Failed to send blog creation notification:', error);
    }
    
    res.status(201).json({
      success: true,
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private
exports.updateBlog = async (req, res) => {
  try {
    let blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is blog owner or admin
    if (blog.authorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: `User ${req.user.id} is not authorized to update this blog`
      });
    }
    
    blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is blog owner or admin
    if (blog.authorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: `User ${req.user.id} is not authorized to delete this blog`
      });
    }
    
    // Updated to use deleteOne instead of remove
    await blog.deleteOne();
    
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

// @desc    Archive blog
// @route   PUT /api/blogs/:id/archive
// @access  Private
exports.archiveBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is blog owner or admin
    if (blog.authorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: `User ${req.user.id} is not authorized to archive this blog`
      });
    }
    
    blog.status = 'archived';
    await blog.save();
    
    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Unarchive blog
// @route   PUT /api/blogs/:id/unarchive
// @access  Private
exports.unarchiveBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is blog owner or admin
    if (blog.authorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: `User ${req.user.id} is not authorized to unarchive this blog`
      });
    }
    
    blog.status = 'published';
    await blog.save();
    
    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Like a blog
// @route   PUT /api/blogs/:id/like
// @access  Private
exports.likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: `Blog not found with id of ${req.params.id}`
      });
    }
    
    // Check if user already liked the blog
    if (blog.likedBy && blog.likedBy.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You have already liked this blog'
      });
    }
    
    // Add user to likedBy array and increment like count
    blog.likedBy.push(req.user.id);
    blog.likes += 1;
    await blog.save();
    
    res.status(200).json({
      success: true,
      data: blog
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get blog comments
// @route   GET /api/blogs/:id/comments
// @access  Public
exports.getBlogComments = async (req, res) => {
  try {
    const comments = await Comment.find({ blogId: req.params.id });
    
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

// @desc    Get user's blogs
// @route   GET /api/blogs/user/blogs
// @access  Private
exports.getUserBlogs = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = { authorId: req.user.id };
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }
    
    const blogs = await Blog.find(query).sort('-createdAt');
    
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

// @desc    Get user's liked blogs
// @route   GET /api/blogs/user/liked
// @access  Private
exports.getUserLikedBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      likedBy: req.user.id,
      status: 'published'
    }).sort('-createdAt');
    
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
