const Notification = require('../models/Notification');
const User = require('../models/User');

// Notification types for different events
const NOTIFICATION_TYPES = {
  EBOOK_CREATED: 'ebook_created',
  EBOOK_APPROVED: 'ebook_approved',
  EBOOK_REJECTED: 'ebook_rejected',
  EBOOK_PURCHASE_REQUEST: 'ebook_purchase_request',
  EBOOK_PURCHASE_APPROVED: 'ebook_purchase_approved',
  EBOOK_PURCHASE_REJECTED: 'ebook_purchase_rejected',
  USER_REGISTERED: 'user_registered',
  COINS_GRANTED: 'coins_granted',
  COINS_DEDUCTED: 'coins_deducted',
  BLOG_CREATED: 'blog_created',
  COMMENT_ADDED: 'comment_added',
  QUIZ_COMPLETED: 'quiz_completed',
  WITHDRAWAL_REQUEST: 'withdrawal_request',
  WITHDRAWAL_APPROVED: 'withdrawal_approved',
  WITHDRAWAL_REJECTED: 'withdrawal_rejected'
};

// Priority levels for different notification types
const NOTIFICATION_PRIORITIES = {
  [NOTIFICATION_TYPES.EBOOK_CREATED]: 'medium',
  [NOTIFICATION_TYPES.EBOOK_APPROVED]: 'high',
  [NOTIFICATION_TYPES.EBOOK_REJECTED]: 'high',
  [NOTIFICATION_TYPES.EBOOK_PURCHASE_REQUEST]: 'high',
  [NOTIFICATION_TYPES.EBOOK_PURCHASE_APPROVED]: 'high',
  [NOTIFICATION_TYPES.EBOOK_PURCHASE_REJECTED]: 'high',
  [NOTIFICATION_TYPES.USER_REGISTERED]: 'low',
  [NOTIFICATION_TYPES.COINS_GRANTED]: 'medium',
  [NOTIFICATION_TYPES.COINS_DEDUCTED]: 'medium',
  [NOTIFICATION_TYPES.BLOG_CREATED]: 'low',
  [NOTIFICATION_TYPES.COMMENT_ADDED]: 'low',
  [NOTIFICATION_TYPES.QUIZ_COMPLETED]: 'low',
  [NOTIFICATION_TYPES.WITHDRAWAL_REQUEST]: 'high',
  [NOTIFICATION_TYPES.WITHDRAWAL_APPROVED]: 'high',
  [NOTIFICATION_TYPES.WITHDRAWAL_REJECTED]: 'high'
};

// Get admin users for admin notifications
const getAdminUsers = async () => {
  try {
    const adminUsers = await User.find({ role: 'admin' }).select('_id');
    return adminUsers.map(user => user._id);
  } catch (error) {
    console.error('Error fetching admin users:', error);
    return [];
  }
};

// Create notification for admins
const notifyAdmins = async (title, message, type = 'info', priority = 'medium', additionalData = {}) => {
  try {
    const adminUserIds = await getAdminUsers();
    
    if (adminUserIds.length === 0) {
      console.log('No admin users found for notification');
      return;
    }

    const notification = await Notification.create({
      title,
      message,
      type,
      priority,
      targetAudience: 'admins',
      targetUsers: adminUserIds,
      createdBy: additionalData.createdBy || adminUserIds[0], // Use first admin as creator if none specified
      ...additionalData
    });

    console.log(`Admin notification created: ${title}`);
    return notification;
  } catch (error) {
    console.error('Error creating admin notification:', error);
  }
};

// Create notification for specific user
const notifyUser = async (userId, title, message, type = 'info', priority = 'medium', additionalData = {}) => {
  try {
    const notification = await Notification.create({
      title,
      message,
      type,
      priority,
      targetAudience: 'specific',
      targetUsers: [userId],
      createdBy: additionalData.createdBy || userId,
      ...additionalData
    });

    console.log(`User notification created for ${userId}: ${title}`);
    return notification;
  } catch (error) {
    console.error('Error creating user notification:', error);
  }
};

// Create notification for all users
const notifyAllUsers = async (title, message, type = 'info', priority = 'medium', additionalData = {}) => {
  try {
    const notification = await Notification.create({
      title,
      message,
      type,
      priority,
      targetAudience: 'all',
      createdBy: additionalData.createdBy,
      ...additionalData
    });

    console.log(`Global notification created: ${title}`);
    return notification;
  } catch (error) {
    console.error('Error creating global notification:', error);
  }
};

// Specific notification functions for different events
const notificationFunctions = {
  // Ebook notifications
  ebookCreated: async (ebookData, authorId) => {
    const title = 'New Ebook Submitted';
    const message = `A new ebook "${ebookData.title}" has been submitted by ${ebookData.authorName} and is pending approval.`;
    
    await notifyAdmins(
      title,
      message,
      'info',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.EBOOK_CREATED],
      { createdBy: authorId }
    );
  },

  ebookApproved: async (ebookData, userId) => {
    const title = 'Ebook Approved';
    const message = `Your ebook "${ebookData.title}" has been approved and is now available for purchase.`;
    
    await notifyUser(
      userId,
      title,
      message,
      'success',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.EBOOK_APPROVED]
    );
  },

  ebookRejected: async (ebookData, userId, reason = '') => {
    const title = 'Ebook Rejected';
    const message = `Your ebook "${ebookData.title}" has been rejected.${reason ? ` Reason: ${reason}` : ''}`;
    
    await notifyUser(
      userId,
      title,
      message,
      'error',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.EBOOK_REJECTED]
    );
  },

  ebookPurchaseRequest: async (requestData, ebookData) => {
    const title = 'New Ebook Purchase Request';
    const message = `User ${requestData.userName} has requested to purchase "${ebookData.title}" for $${ebookData.price}.`;
    
    await notifyAdmins(
      title,
      message,
      'info',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.EBOOK_PURCHASE_REQUEST]
    );
  },

  ebookPurchaseApproved: async (requestData, ebookData, userId) => {
    const title = 'Ebook Purchase Approved';
    const message = `Your purchase request for "${ebookData.title}" has been approved. The ebook is now available in your library.`;
    
    await notifyUser(
      userId,
      title,
      message,
      'success',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.EBOOK_PURCHASE_APPROVED]
    );
  },

  ebookPurchaseRejected: async (requestData, ebookData, userId, reason = '') => {
    const title = 'Ebook Purchase Rejected';
    const message = `Your purchase request for "${ebookData.title}" has been rejected.${reason ? ` Reason: ${reason}` : ''}`;
    
    await notifyUser(
      userId,
      title,
      message,
      'error',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.EBOOK_PURCHASE_REJECTED]
    );
  },

  // User notifications
  userRegistered: async (userData) => {
    const title = 'New User Registration';
    const message = `New user ${userData.name} (${userData.email}) has registered.`;
    
    await notifyAdmins(
      title,
      message,
      'info',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.USER_REGISTERED]
    );
  },

  // Coin notifications
  coinsGranted: async (userId, amount, reason, adminId) => {
    const title = 'Coins Granted';
    const message = `You have been granted ${amount} coins.${reason ? ` Reason: ${reason}` : ''}`;
    
    await notifyUser(
      userId,
      title,
      message,
      'success',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.COINS_GRANTED],
      { createdBy: adminId }
    );
  },

  coinsDeducted: async (userId, amount, reason) => {
    const title = 'Coins Deducted';
    const message = `${amount} coins have been deducted from your account.${reason ? ` Reason: ${reason}` : ''}`;
    
    await notifyUser(
      userId,
      title,
      message,
      'warning',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.COINS_DEDUCTED]
    );
  },

  // Coin purchase (packages) notifications
  coinPurchaseRequest: async (requestData, packageData) => {
    const title = 'New Coin Purchase Request';
    const message = `User ${requestData.userName} requested ${packageData.coins} coins for $${packageData.priceUSD}.`;
    await notifyAdmins(title, message, 'info', 'high');
  },

  coinPurchaseApproved: async (userId, coins, priceUSD, notes = '') => {
    const title = 'Coin Purchase Approved';
    const message = `Your request for ${coins} coins ($${priceUSD}) has been approved.${notes ? ` Notes: ${notes}` : ''}`;
    await notifyUser(userId, title, message, 'success', 'high');
  },

  coinPurchaseRejected: async (userId, coins, priceUSD, reason = '') => {
    const title = 'Coin Purchase Rejected';
    const message = `Your request for ${coins} coins ($${priceUSD}) was rejected.${reason ? ` Reason: ${reason}` : ''}`;
    await notifyUser(userId, title, message, 'error', 'high');
  },

  // Blog notifications
  blogCreated: async (blogData, authorId) => {
    const title = 'New Blog Post';
    const message = `A new blog post "${blogData.title}" has been published by ${blogData.authorName}.`;
    // Keep creation timestamp; frontend now filters by user signup date, and API sorts by -createdAt
    await notifyAllUsers(
      title,
      message,
      'info',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.BLOG_CREATED],
      { createdBy: authorId }
    );
  },

  commentAdded: async (commentData, blogTitle, authorId) => {
    const title = 'New Comment';
    const message = `A new comment has been added to "${blogTitle}" by ${commentData.authorName}.`;
    
    await notifyAllUsers(
      title,
      message,
      'info',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.COMMENT_ADDED],
      { createdBy: authorId }
    );
  },

  // Quiz notifications
  quizCompleted: async (userId, score, totalQuestions) => {
    const title = 'Quiz Completed';
    const message = `Congratulations! You completed the quiz with a score of ${score}/${totalQuestions}.`;
    
    await notifyUser(
      userId,
      title,
      message,
      'success',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.QUIZ_COMPLETED]
    );
  },

  // Withdrawal notifications
  withdrawalRequest: async (requestData) => {
    const title = 'New Withdrawal Request';
    const message = `User ${requestData.userName} has requested to withdraw ${Math.abs(requestData.amount)} coins.`;
    
    await notifyAdmins(
      title,
      message,
      'info',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.WITHDRAWAL_REQUEST]
    );
  },

  withdrawalApproved: async (userId, amount, notes = '') => {
    const title = 'Withdrawal Approved';
    const message = `Your withdrawal request for ${amount} coins has been approved.${notes ? ` Notes: ${notes}` : ''}`;
    
    await notifyUser(
      userId,
      title,
      message,
      'success',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.WITHDRAWAL_APPROVED]
    );
  },

  withdrawalRejected: async (userId, amount, reason = '') => {
    const title = 'Withdrawal Rejected';
    const message = `Your withdrawal request for ${amount} coins has been rejected.${reason ? ` Reason: ${reason}` : ''}`;
    
    await notifyUser(
      userId,
      title,
      message,
      'error',
      NOTIFICATION_PRIORITIES[NOTIFICATION_TYPES.WITHDRAWAL_REJECTED]
    );
  }
};

module.exports = {
  NOTIFICATION_TYPES,
  NOTIFICATION_PRIORITIES,
  notifyAdmins,
  notifyUser,
  notifyAllUsers,
  ...notificationFunctions
};
