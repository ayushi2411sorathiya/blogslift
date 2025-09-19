const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Get all notifications (admin)
// @route   GET /api/notifications
// @access  Private/Admin
exports.getNotifications = async (req, res) => {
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
    query = Notification.find(JSON.parse(queryStr))
      .populate('createdBy', 'name email')
      .populate('targetUsers', 'name email');
    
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
    const total = await Notification.countDocuments();
    
    query = query.skip(startIndex).limit(limit);
    
    // Execute query
    const notifications = await query;
    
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
      count: notifications.length,
      pagination,
      total,
      data: notifications
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user notifications (paginated)
// @route   GET /api/notifications/user
// @access  Private
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('createdAt');

    // Pagination params
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    // Base filter for user-visible notifications
    const filter = {
      $and: [
        { isActive: true },
        {
          $or: [
            { targetAudience: 'all' },
            { targetAudience: 'users' },
            { targetUsers: userId }
          ]
        },
        {
          $or: [
            { endDate: null },
            { endDate: { $gte: new Date() } }
          ]
        },
        // Only show notifications created after the user registered
        user ? { createdAt: { $gte: user.createdAt } } : {}
      ]
    };

    const total = await Notification.countDocuments(filter);

    const notifications = await Notification.find(filter)
      .populate('createdBy', 'name')
      .sort('-createdAt')
      .skip(startIndex)
      .limit(limit);

    // Add isRead field to each notification for this user
    const notificationsWithReadStatus = notifications.map(notification => {
      const notificationObj = notification.toObject();
      notificationObj.isRead = notification.readBy && notification.readBy.includes(userId);
      return notificationObj;
    });

    const pagination = {};
    if (endIndex < total) {
      pagination.next = { page: page + 1, limit };
    }
    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
    }

    res.status(200).json({
      success: true,
      count: notificationsWithReadStatus.length,
      total,
      pagination,
      data: notificationsWithReadStatus
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create notification
// @route   POST /api/notifications
// @access  Private/Admin
exports.createNotification = async (req, res) => {
  try {
    req.body.createdBy = req.user.id;
    
    const notification = await Notification.create(req.body);
    
    const populatedNotification = await Notification.findById(notification._id)
      .populate('createdBy', 'name email')
      .populate('targetUsers', 'name email');

    res.status(201).json({
      success: true,
      data: populatedNotification
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update notification
// @route   PUT /api/notifications/:id
// @access  Private/Admin
exports.updateNotification = async (req, res) => {
  try {
    let notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: `Notification not found with id of ${req.params.id}`
      });
    }
    
    notification = await Notification.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
    .populate('createdBy', 'name email')
    .populate('targetUsers', 'name email');
    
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

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private/Admin
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: `Notification not found with id of ${req.params.id}`
      });
    }
    
    await notification.deleteOne();
    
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

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: `Notification not found with id of ${req.params.id}`
      });
    }
    
    // Add user to readBy array if not already there
    if (!notification.readBy.includes(req.user.id)) {
      notification.readBy.push(req.user.id);
      await notification.save();
    }
    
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

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get all unread notifications for this user
    const unreadNotifications = await Notification.find({
      $and: [
        { isActive: true },
        {
          $or: [
            { targetAudience: 'all' },
            { targetAudience: 'users' },
            { targetUsers: userId }
          ]
        },
        { readBy: { $ne: userId } }
      ]
    });
    
    // Mark all as read
    await Promise.all(
      unreadNotifications.map(async (notification) => {
        if (!notification.readBy.includes(userId)) {
          notification.readBy.push(userId);
          await notification.save();
        }
      })
    );
    
    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get notification statistics
// @route   GET /api/notifications/stats
// @access  Private/Admin
exports.getNotificationStats = async (req, res) => {
  try {
    const totalNotifications = await Notification.countDocuments();
    const activeNotifications = await Notification.countDocuments({ isActive: true });
    const todayNotifications = await Notification.countDocuments({
      createdAt: { $gte: new Date().setHours(0, 0, 0, 0) }
    });
    
    res.status(200).json({
      success: true,
      data: {
        total: totalNotifications,
        active: activeNotifications,
        today: todayNotifications
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get notifications by type
// @route   GET /api/notifications/type/:type
// @access  Private/Admin
exports.getNotificationsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 10 } = req.query;
    
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    
    const notifications = await Notification.find({ type })
      .populate('userId', 'name email profileImage')
      .populate('adminId', 'name email')
      .sort('-createdAt')
      .skip(startIndex)
      .limit(parseInt(limit));
    
    const total = await Notification.countDocuments({ type });
    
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
      count: notifications.length,
      pagination,
      data: notifications
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Count unread notifications for this user based on targetAudience and targetUsers
    // Additionally ensure we only count notifications after user signup
    const user = await User.findById(userId).select('createdAt');
    const count = await Notification.countDocuments({
      $and: [
        { isActive: true },
        {
          $or: [
            { targetAudience: 'all' },
            { targetAudience: 'users' },
            { targetUsers: userId }
          ]
        },
        {
          $or: [
            { endDate: null },
            { endDate: { $gte: new Date() } }
          ]
        },
        {
          $or: [
            { readBy: { $ne: userId } },
            { readBy: { $exists: false } }
          ]
        },
        user ? { createdAt: { $gte: user.createdAt } } : {}
      ]
    });
    
    res.status(200).json({
      success: true,
      data: { count }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
}; 