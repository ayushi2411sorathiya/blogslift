
const CoinTransaction = require('../models/CoinTransaction');
const CoinPackage = require('../models/CoinPackage');
const CoinPurchaseRequest = require('../models/CoinPurchaseRequest');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const { 
  withdrawalRequest, 
  withdrawalApproved, 
  withdrawalRejected,
  coinPurchaseRequest,
  coinPurchaseApproved,
  coinPurchaseRejected
} = require('../utils/notificationService');

// ========== Coin Packages ==========
// @desc    List coin packages (public)
// @route   GET /api/coins/packages
// @access  Public
exports.listPackages = async (req, res) => {
  try {
    const packages = await CoinPackage.find({ status: 'active' }).sort('priceUSD');
    res.status(200).json({ success: true, data: packages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create coin package
// @route   POST /api/coins/packages
// @access  Private/Admin
exports.createPackage = async (req, res) => {
  try {
    const { name, coins, priceUSD, status } = req.body;
    const pkg = await CoinPackage.create({ name, coins, priceUSD, status });
    res.status(201).json({ success: true, data: pkg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update coin package
// @route   PUT /api/coins/packages/:id
// @access  Private/Admin
exports.updatePackage = async (req, res) => {
  try {
    const pkg = await CoinPackage.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    res.status(200).json({ success: true, data: pkg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Delete coin package
// @route   DELETE /api/coins/packages/:id
// @access  Private/Admin
exports.deletePackage = async (req, res) => {
  try {
    const pkg = await CoinPackage.findByIdAndDelete(req.params.id);
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found' });
    }
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ========== Purchase Requests ==========
// @desc    Create coin purchase request (user)
// @route   POST /api/coins/purchase-requests
// @access  Private
exports.createPurchaseRequest = async (req, res) => {
  try {
    const { packageId } = req.body;
    const pkg = await CoinPackage.findById(packageId);
    if (!pkg || pkg.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Invalid package' });
    }
    const user = await User.findById(req.user.id);
    const request = await CoinPurchaseRequest.create({
      userId: user._id,
      userName: user.name,
      userEmail: user.email,
      packageId: pkg._id,
      coins: pkg.coins,
      priceUSD: pkg.priceUSD,
      status: 'pending'
    });
    // Notify admins
    try {
      await sendEmail({
        to: process.env.EMAIL_USERNAME,
        subject: 'New Coin Purchase Request',
        text: `User ${user.name} requested ${pkg.coins} coins package for $${pkg.priceUSD}.`
      });
    } catch (e) {}
    try {
      await coinPurchaseRequest({ userName: user.name }, { coins: pkg.coins, priceUSD: pkg.priceUSD });
    } catch (e) {}
    res.status(201).json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    List coin purchase requests (admin)
// @route   GET /api/coins/purchase-requests
// @access  Private/Admin
exports.listPurchaseRequests = async (req, res) => {
  try {
    const requests = await CoinPurchaseRequest.find().sort('-createdAt').populate('packageId');
    res.status(200).json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Process purchase request (approve/reject)
// @route   PUT /api/coins/purchase-requests/:id
// @access  Private/Admin
exports.processPurchaseRequest = async (req, res) => {
  try {
    const { status, notes } = req.body;
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const request = await CoinPurchaseRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Request already processed' });
    }
    request.status = status;
    request.notes = notes;
    request.processedAt = new Date();
    await request.save();

    const user = await User.findById(request.userId);
    if (status === 'approved' && user) {
      user.coins += request.coins;
      await user.save();
      await CoinTransaction.create({
        userId: user._id,
        userName: user.name,
        userImage: user.profileImage,
        type: 'admin-grant',
        amount: request.coins,
        balance: user.coins,
        description: `Approved purchase: ${request.coins} coins for $${request.priceUSD}`,
        reference: `coin-purchase-${request._id}`
      });
      try {
        await sendEmail({
          to: user.email,
          subject: 'Coin Purchase Approved',
          text: `Your coin purchase request has been approved. ${request.coins} coins added. ${notes ? 'Notes: ' + notes : ''}`
        });
      } catch (e) {}
      try {
        await coinPurchaseApproved(user._id, request.coins, request.priceUSD, notes);
      } catch (e) {}
    }
    if (status === 'rejected' && user) {
      try {
        await sendEmail({
          to: user.email,
          subject: 'Coin Purchase Rejected',
          text: `Your coin purchase request was rejected.${notes ? ' Reason: ' + notes : ''}`
        });
      } catch (e) {}
      try {
        await coinPurchaseRejected(user._id, request.coins, request.priceUSD, notes);
      } catch (e) {}
    }

    res.status(200).json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get all transactions
// @route   GET /api/coins/transactions
// @access  Private/Admin
exports.getTransactions = async (req, res) => {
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
    query = CoinTransaction.find(JSON.parse(queryStr));
    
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
    const total = await CoinTransaction.countDocuments();
    
    query = query.skip(startIndex).limit(limit);
    
    // Execute query
    const transactions = await query;
    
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
      count: transactions.length,
      pagination,
      data: transactions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get my transactions
// @route   GET /api/coins/my-transactions
// @access  Private
exports.getMyTransactions = async (req, res) => {
  try {
    const transactions = await CoinTransaction.find({ userId: req.user.id }).sort('-createdAt');
    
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

// @desc    Request coin withdrawal
// @route   POST /api/coins/withdraw
// @access  Private
exports.requestWithdrawal = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { amount } = req.body;
    
    // Basic validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid amount'
      });
    }
    
    if (amount > user.coins) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient coins'
      });
    }
    
    if (amount < 30) {
      return res.status(400).json({
        success: false,
        message: 'Minimum withdrawal amount is 30 coins'
      });
    }
    
    // Create transaction record
    const transaction = await CoinTransaction.create({
      userId: user._id,
      userName: user.name,
      userImage: user.profileImage,
      type: 'withdraw',
      amount: -amount, // Negative amount for withdrawal
      balance: user.coins - amount,
      description: 'Withdrawal request',
      reference: `withdraw-${Date.now()}`,
      status: 'pending'
    });
    
    // Update user balance
    user.coins -= amount;
    await user.save();
    
    // Try to notify admin via email
    try {
      await sendEmail({
        to: process.env.EMAIL_USERNAME, // Admin email
        subject: 'New Withdrawal Request',
        text: `
          <h1>New Withdrawal Request</h1>
          <p>User: ${user.name} (${user.email})</p>
          <p>Amount: ${amount} coins</p>
          <p>Please process this request in the admin panel.</p>
        `
      });
    } catch (error) {
      console.log('Admin email notification failed', error);
    }
    
    // Send notification to admins via notification system
    try {
      await withdrawalRequest(transaction);
    } catch (error) {
      console.error('Failed to send withdrawal request notification:', error);
    }
    
    res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Log blog share transaction
// @route   POST /api/coins/blog-share
// @access  Private
exports.logBlogShare = async (req, res) => {
  try {
    const { blogId, blogTitle } = req.body;
    
    if (!blogId || !blogTitle) {
      return res.status(400).json({
        success: false,
        message: 'Please provide blog details'
      });
    }
    
    const user = await User.findById(req.user.id);
    
    // Update user balance
    user.coins += 1;
    await user.save();
    
    // Create transaction record
    const transaction = await CoinTransaction.create({
      userId: user._id,
      userName: user.name,
      userImage: user.profileImage,
      type: 'blog-share',
      amount: 1,
      balance: user.coins,
      description: `Shared blog: ${blogTitle}`,
      reference: `blog-share-${blogId}`
    });
    
    res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Process withdrawal request
// @route   PUT /api/coins/transactions/:id
// @access  Private/Admin
exports.processTransaction = async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid status (approved/rejected)'
      });
    }
    
    const transaction = await CoinTransaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: `Transaction not found with id of ${req.params.id}`
      });
    }
    
    if (transaction.type !== 'withdraw') {
      return res.status(400).json({
        success: false,
        message: 'Only withdrawal transactions can be processed'
      });
    }
    
    if (transaction.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This transaction has already been processed'
      });
    }
    
    transaction.status = status;
    transaction.processedAt = Date.now();
    
    if (status === 'approved') {
      transaction.approvalNote = notes;
    } else {
      transaction.rejectionReason = notes;
      
      // If rejected, refund the coins to user
      const user = await User.findById(transaction.userId);
      if (user) {
        user.coins -= transaction.amount; // Since withdrawal amounts are stored as negative
        await user.save();
        
        // Create refund transaction
        await CoinTransaction.create({
          userId: user._id,
          userName: user.name,
          userImage: user.profileImage,
          type: 'admin-grant',
          amount: -transaction.amount, // Convert negative to positive
          balance: user.coins,
          description: 'Refund from rejected withdrawal',
          reference: `refund-${transaction._id}`
        });
      }
    }
    
    await transaction.save();
    
    // Attempt to notify user via email
    const user = await User.findById(transaction.userId);
    if (user) {
      try {
        await sendEmail({
          to: user.email,
          subject: `Withdrawal Request ${status.toUpperCase()}`,
          text: `
            <h1>Withdrawal Request ${status.toUpperCase()}</h1>
            <p>Your withdrawal request for ${Math.abs(transaction.amount)} coins has been ${status}.</p>
            ${notes ? `<p>Note: ${notes}</p>` : ''}
            <p>Current coin balance: ${user.coins}</p>
          `
        });
      } catch (error) {
        console.log('User email notification failed', error);
      }
      
      // Send notification via notification system
      try {
        if (status === 'approved') {
          await withdrawalApproved(user._id, Math.abs(transaction.amount), notes);
        } else {
          await withdrawalRejected(user._id, Math.abs(transaction.amount), notes);
        }
      } catch (error) {
        console.error('Failed to send withdrawal status notification:', error);
      }
    }
    
    res.status(200).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update reward settings
// @route   PUT /api/coins/settings
// @access  Private/Admin
exports.updateSettings = async (req, res) => {
  try {
    // In a real implementation, this would update settings in a database
    // For this demo, we'll just return success
    
    res.status(200).json({
      success: true,
      data: req.body
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
