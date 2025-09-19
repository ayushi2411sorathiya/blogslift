
const Ebook = require('../models/Ebook');
const EbookRequest = require('../models/EbookRequest');
const UserPurchase = require('../models/UserPurchase');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');
const { 
  ebookCreated, 
  ebookApproved, 
  ebookRejected,
  ebookPurchaseRequest,
  ebookPurchaseApproved,
  ebookPurchaseRejected
} = require('../utils/notificationService');

// @desc    Get all ebooks
// @route   GET /api/ebooks
// @access  Public
exports.getEbooks = async (req, res) => {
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
    query = Ebook.find(JSON.parse(queryStr));
    
    // Search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query = query.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex }
        ]
      });
    }
    
    // Category filter
    if (req.query.categoryId && req.query.categoryId !== 'all') {
      query = query.find({ categoryId: req.query.categoryId });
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
    const totalQuery = Ebook.find(JSON.parse(queryStr));
    
    // Apply search filter to count query
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      totalQuery.find({
        $or: [
          { title: searchRegex },
          { description: searchRegex }
        ]
      });
    }
    
    // Apply category filter to count query
    if (req.query.categoryId && req.query.categoryId !== 'all') {
      totalQuery.find({ categoryId: req.query.categoryId });
    }
    
    const total = await totalQuery.countDocuments();
    
    query = query.skip(startIndex).limit(limit);
    
    // Execute query
    const ebooks = await query;
    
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
      data: ebooks
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single ebook
// @route   GET /api/ebooks/:id
// @access  Public
exports.getEbook = async (req, res) => {
  try {
    const ebook = await Ebook.findById(req.params.id);
    
    if (!ebook) {
      return res.status(404).json({
        success: false,
        message: `Ebook not found with id of ${req.params.id}`
      });
    }
    
    res.status(200).json({
      success: true,
      data: ebook
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create new ebook
// @route   POST /api/ebooks
// @access  Private
exports.createEbook = async (req, res) => {
  try {
    // Check for either pdfUrl or fileUrl (support both for backward compatibility)
    if (!req.body.pdfUrl && !req.body.fileUrl) {
      return res.status(400).json({
        success: false,
        message: 'Document file is required.'
      });
    }
    
    // Add user to req.body
    req.body.authorId = req.user.id;
    req.body.authorName = req.user.name;
    req.body.authorImage = req.user.profileImage;
    
    // Map fileUrl to pdfUrl if needed (for backward compatibility)
    if (req.body.fileUrl && !req.body.pdfUrl) {
      req.body.pdfUrl = req.body.fileUrl;
    }
    
    const ebook = await Ebook.create(req.body);
    
    // Send notification to admins about new ebook
    try {
      await ebookCreated(ebook, req.user.id);
    } catch (error) {
      console.error('Failed to send ebook creation notification:', error);
    }
    
    res.status(201).json({
      success: true,
      data: ebook
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update ebook
// @route   PUT /api/ebooks/:id
// @access  Private
exports.updateEbook = async (req, res) => {
  try {
    let ebook = await Ebook.findById(req.params.id);
    
    if (!ebook) {
      return res.status(404).json({
        success: false,
        message: `Ebook not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is ebook owner or admin
    if (ebook.authorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'User not authorized to update this ebook'
      });
    }
    
    ebook = await Ebook.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      data: ebook
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete ebook
// @route   DELETE /api/ebooks/:id
// @access  Private
exports.deleteEbook = async (req, res) => {
  try {
    const ebook = await Ebook.findById(req.params.id);
    
    if (!ebook) {
      return res.status(404).json({
        success: false,
        message: `Ebook not found with id of ${req.params.id}`
      });
    }
    
    // Make sure user is ebook owner or admin
    if (ebook.authorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'User not authorized to delete this ebook'
      });
    }
    
    // Use deleteOne instead of remove (which is deprecated)
    await ebook.deleteOne();
    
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

// @desc    Update ebook status (approve/reject)
// @route   PUT /api/ebooks/:id/status
// @access  Private/Admin
exports.updateEbookStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const ebook = await Ebook.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true
      }
    );
    
    if (!ebook) {
      return res.status(404).json({
        success: false,
        message: `Ebook not found with id of ${req.params.id}`
      });
    }
    
    res.status(200).json({
      success: true,
      data: ebook
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Submit buy request for ebook
// @route   POST /api/ebooks/:id/buy-request
// @access  Private
exports.submitBuyRequest = async (req, res) => {
  try {
    const { message } = req.body;
    const ebookId = req.params.id;
    
    // Check if ebook exists and is approved
    const ebook = await Ebook.findById(ebookId);
    if (!ebook) {
      return res.status(404).json({
        success: false,
        message: 'Ebook not found'
      });
    }
    
    if (ebook.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'This ebook is not available for purchase'
      });
    }
    
    // No coin checks for request phase (priced in USD). Anyone can request.
    
    // Check if user already has a pending request
    const existingRequest = await EbookRequest.findOne({
      ebookId,
      userId: req.user.id,
      status: 'pending'
    });
    
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request for this ebook'
      });
    }
    
    // Create buy request
    const buyRequest = await EbookRequest.create({
      ebookId,
      userId: req.user.id,
      userName: req.user.name,
      userEmail: req.user.email,
      message
    });
    
    // Send notification to admins about new purchase request
    try {
      await ebookPurchaseRequest(buyRequest, ebook);
    } catch (error) {
      console.error('Failed to send purchase request notification:', error);
    }
    
    res.status(201).json({
      success: true,
      data: buyRequest
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get all buy requests for an ebook (Admin only)
// @route   GET /api/ebooks/:id/buy-requests
// @access  Private/Admin
exports.getBuyRequests = async (req, res) => {
  try {
    const ebookId = req.params.id;
    
    const buyRequests = await EbookRequest.find({ ebookId })
      .populate('userId', 'name email')
      .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: buyRequests.length,
      data: buyRequests
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Approve buy request (Admin only)
// @route   PUT /api/ebooks/buy-requests/:requestId/approve
// @access  Private/Admin
exports.approveBuyRequest = async (req, res) => {
  try {
    const requestId = req.params.requestId;
    
    const buyRequest = await EbookRequest.findById(requestId);
    if (!buyRequest) {
      return res.status(404).json({
        success: false,
        message: 'Buy request not found'
      });
    }
    
    if (buyRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed'
      });
    }
    
    // Get ebook details
    const ebook = await Ebook.findById(buyRequest.ebookId);
    if (!ebook) {
      return res.status(404).json({
        success: false,
        message: 'Ebook not found'
      });
    }
    
    const user = await User.findById(buyRequest.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Create purchase record
    await UserPurchase.create({
      userId: buyRequest.userId,
      ebookId: buyRequest.ebookId,
      price: ebook.price
    });
    
    // Update buy request status
    buyRequest.status = 'approved';
    buyRequest.contacted = true;
    await buyRequest.save();
    
    // Award coins to both buyer and seller on approval
    try {
      const CoinTransaction = require('../models/CoinTransaction');
      const CoinSettings = require('../models/CoinSettings');
      const coinSettings = await CoinSettings.findOne() || { ebookPurchaseReward: 5, ebookSaleReward: 5 };
      const buyerReward = coinSettings.ebookPurchaseReward || 5;
      const sellerReward = coinSettings.ebookSaleReward || 5;

      // Buyer reward
      user.coins = (user.coins || 0) + buyerReward;
      await user.save();
      await CoinTransaction.create({
        userId: user._id,
        userName: user.name,
        userImage: user.profileImage,
        type: 'ebook-purchase-reward',
        amount: buyerReward,
        balance: user.coins,
        description: `Coins awarded for ebook purchase approval of "${ebook.title}"`,
        reference: `ebook-purchase-${buyRequest._id}`
      });

      // Seller reward
      const seller = await User.findById(ebook.authorId);
      if (seller) {
        seller.coins = (seller.coins || 0) + sellerReward;
        await seller.save();
        await CoinTransaction.create({
          userId: seller._id,
          userName: seller.name,
          userImage: seller.profileImage,
          type: 'ebook-sale-reward',
          amount: sellerReward,
          balance: seller.coins,
          description: `Coins awarded for selling ebook "${ebook.title}"`,
          reference: `ebook-sale-${buyRequest._id}`
        });
      }
    } catch (e) {
      console.error('Failed to create coin rewards for ebook approval:', e);
    }

    // Send notification to user about approved purchase
    try {
      await ebookPurchaseApproved(buyRequest, ebook, buyRequest.userId);
    } catch (error) {
      console.error('Failed to send purchase approval notification:', error);
    }
    
    res.status(200).json({
      success: true,
      data: buyRequest
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Reject buy request (Admin only)
// @route   PUT /api/ebooks/buy-requests/:requestId/reject
// @access  Private/Admin
exports.rejectBuyRequest = async (req, res) => {
  try {
    const requestId = req.params.requestId;
    
    const buyRequest = await EbookRequest.findById(requestId);
    if (!buyRequest) {
      return res.status(404).json({
        success: false,
        message: 'Buy request not found'
      });
    }
    
    if (buyRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'This request has already been processed'
      });
    }
    
    buyRequest.status = 'rejected';
    buyRequest.contacted = true;
    await buyRequest.save();
    
    // Send notification to user about rejected purchase
    try {
      await ebookPurchaseRejected(buyRequest, ebook, buyRequest.userId);
    } catch (error) {
      console.error('Failed to send purchase rejection notification:', error);
    }
    
    res.status(200).json({
      success: true,
      data: buyRequest
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get user's purchased ebooks
// @route   GET /api/ebooks/my-purchases
// @access  Private
exports.getMyPurchases = async (req, res) => {
  try {
    const purchases = await UserPurchase.find({ userId: req.user.id })
      .populate('ebookId')
      .sort('-purchaseDate');
    
    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Check if user has purchased an ebook
// @route   GET /api/ebooks/:id/purchase-status
// @access  Private
exports.getPurchaseStatus = async (req, res) => {
  try {
    const ebookId = req.params.id;
    
    const purchase = await UserPurchase.findOne({
      userId: req.user.id,
      ebookId
    });
    
    res.status(200).json({
      success: true,
      data: {
        hasPurchased: !!purchase,
        purchaseDate: purchase?.purchaseDate
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Serve PDF file (Download for admin, view-only for users)
// @route   GET /api/ebooks/:id/pdf
// @access  Private (only for users who purchased the ebook or admin)
exports.servePDF = async (req, res) => {
  try {
    const ebookId = req.params.id;
    console.log('Serving PDF for ebook:', ebookId);
    
    // Get ebook details
    const ebook = await Ebook.findById(ebookId);
    if (!ebook) {
      console.log('Ebook not found:', ebookId);
      return res.status(404).json({
        success: false,
        message: 'Ebook not found'
      });
    }
    
    // Use fileUrl if available, otherwise fallback to pdfUrl
    const fileUrl = ebook.fileUrl || ebook.pdfUrl;
    console.log('Ebook found:', ebook.title, 'File URL:', fileUrl);
    
    // Check if user is admin or has purchased the ebook
    if (req.user.role !== 'admin') {
      const purchase = await UserPurchase.findOne({
        userId: req.user.id,
        ebookId: ebookId
      });
      
      if (!purchase) {
        console.log('User has not purchased this ebook:', req.user.id, ebookId);
        return res.status(403).json({
          success: false,
          message: 'You need to purchase this ebook to access the PDF'
        });
      }
      console.log('User has purchased this ebook');
    } else {
      console.log('Admin accessing PDF');
    }
    
    // Extract filename from fileUrl
    const filename = path.basename(fileUrl);
    const filePath = path.join(__dirname, '../uploadsPDF', filename);
    
    console.log('Looking for file at:', filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.log('PDF file not found at:', filePath);
      return res.status(404).json({
        success: false,
        message: 'PDF file not found on server'
      });
    }
    
    console.log('PDF file found, serving...');
    
    // Get file stats
    const stats = fs.statSync(filePath);
    console.log('File size:', stats.size, 'bytes');
    
    // Set headers for PDF download/view
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', stats.size);
    
    // Admin gets download, users get view-only
    if (req.user.role === 'admin') {
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    } else {
      res.setHeader('Content-Disposition', 'inline');
    }
    
    res.setHeader('Cache-Control', 'no-cache');
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.on('error', (error) => {
      console.error('Error reading file stream:', error);
      res.status(500).json({
        success: false,
        message: 'Error reading PDF file'
      });
    });
    
    fileStream.pipe(res);
    
  } catch (err) {
    console.error('Error serving PDF:', err);
    res.status(500).json({
      success: false,
      message: 'Error serving PDF file'
    });
  }
};

// @desc    View document file (View-only, non-downloadable, non-shareable)
// @route   GET /api/ebooks/:id/view
// @access  Private (only for users who purchased the ebook or admin)
exports.viewPDF = async (req, res) => {
  try {
    console.log('=== viewPDF function called ===');
    console.log('Request params:', req.params);
    console.log('Request user:', req.user);
    console.log('Request URL:', req.url);
    console.log('Request method:', req.method);
    
    const ebookId = req.params.id;
    console.log('Viewing document for ebook:', ebookId);
    
    // Get ebook details
    const ebook = await Ebook.findById(ebookId);
    if (!ebook) {
      console.log('Ebook not found:', ebookId);
      return res.status(404).json({
        success: false,
        message: 'Ebook not found'
      });
    }
    
    // Use fileUrl if available, otherwise fallback to pdfUrl
    const fileUrl = ebook.fileUrl || ebook.pdfUrl;
    console.log('Ebook found:', ebook.title, 'File URL:', fileUrl, 'File Type:', ebook.fileType);
    
    // Check if user is admin or has purchased the ebook
    if (req.user.role !== 'admin') {
      const purchase = await UserPurchase.findOne({
        userId: req.user.id,
        ebookId: ebookId
      });
      
      console.log('Purchase check result:', purchase);
      
      if (!purchase) {
        console.log('User has not purchased this ebook:', req.user.id, ebookId);
        return res.status(403).json({
          success: false,
          message: 'You need to purchase this ebook to access the document'
        });
      }
      console.log('User has purchased this ebook');
    } else {
      console.log('Admin accessing document');
    }
    
    // Extract filename from fileUrl
    const filename = path.basename(fileUrl);
    const filePath = path.join(__dirname, '../uploadsPDF', filename);
    
    console.log('Looking for file at:', filePath);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.log('File not found at:', filePath);
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }
    
    console.log('File found, serving in view-only mode...');
    
    // Get file stats
    const stats = fs.statSync(filePath);
    console.log('File size:', stats.size, 'bytes');
    
    // Set appropriate content type based on file type
    let contentType = 'application/pdf';
    let contentDisposition = 'inline';
    
    switch (ebook.fileType) {
      case 'pdf':
        contentType = 'application/pdf';
        break;
      case 'docx':
        contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        contentDisposition = 'inline; filename="' + ebook.originalFileName + '"';
        break;
      case 'ppt':
      case 'pptx':
        contentType = ebook.fileType === 'pptx' 
          ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
          : 'application/vnd.ms-powerpoint';
        contentDisposition = 'inline; filename="' + ebook.originalFileName + '"';
        break;
      case 'txt':
        contentType = 'text/plain';
        contentDisposition = 'inline; filename="' + ebook.originalFileName + '"';
        break;
      default:
        contentType = 'application/octet-stream';
    }
    
    // Set headers for view-only document (non-downloadable, non-shareable)
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stats.size);
    res.setHeader('Content-Disposition', contentDisposition);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY'); // Prevent embedding in iframes
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.on('error', (error) => {
      console.error('Error reading file stream:', error);
      res.status(500).json({
        success: false,
        message: 'Error reading file'
      });
    });
    
    fileStream.pipe(res);
    
  } catch (err) {
    console.error('Error viewing document:', err);
    res.status(500).json({
      success: false,
      message: 'Error viewing document file'
    });
  }
};
