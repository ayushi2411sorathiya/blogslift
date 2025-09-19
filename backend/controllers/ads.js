
const Ad = require('../models/Ad');

// @desc    Get all ads
// @route   GET /api/ads
// @access  Public
exports.getAds = async (req, res) => {
  try {
    let query;
    
    // Copy req.query
    const reqQuery = { ...req.query };
    
    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    
    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    // Finding resource
    query = Ad.find(JSON.parse(queryStr));
    
    // Execute query
    const ads = await query;
    
    // Return ads directly as array for frontend compatibility
     res.status(200).json({
      success: true,
      count: ads.length,
      data: ads
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Get single ad
// @route   GET /api/ads/:id
// @access  Private/Admin
exports.getAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    
    if (!ad) {
      return res.status(404).json({
        success: false,
        message: `Ad not found with id of ${req.params.id}`
      });
    }
    
    res.status(200).json({
      success: true,
      data: ad
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Create new ad
// @route   POST /api/ads
// @access  Private/Admin
exports.createAd = async (req, res) => {
  try {
    const ad = await Ad.create(req.body);
    
    res.status(201).json({
      success: true,
      data: ad
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Update ad
// @route   PUT /api/ads/:id
// @access  Private/Admin
exports.updateAd = async (req, res) => {
  try {
    const ad = await Ad.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    if (!ad) {
      return res.status(404).json({
        success: false,
        message: `Ad not found with id of ${req.params.id}`
      });
    }
    
      res.status(200).json({
      success: true,
      data: ad
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// @desc    Delete ad
// @route   DELETE /api/ads/:id
// @access  Private/Admin
exports.deleteAd = async (req, res) => {
  try {
    const ad = await Ad.findById(req.params.id);
    
    if (!ad) {
      return res.status(404).json({
        success: false,
        message: `Ad not found with id of ${req.params.id}`
      });
    }
    
    // Updated to use deleteOne instead of remove (which is deprecated)
    await ad.deleteOne();
    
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
