const FestivalTheme = require('../models/FestivalTheme');

// Get all festival themes
exports.getFestivalThemes = async (req, res) => {
  try {
    const themes = await FestivalTheme.find().populate('createdBy', 'name email');
    
    res.status(200).json({
      success: true,
      data: themes
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get active festival theme
exports.getActiveFestivalTheme = async (req, res) => {
  try {
    const now = new Date();
    const activeTheme = await FestivalTheme.findOne({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now }
    }).populate('createdBy', 'name email');
    
    res.status(200).json({
      success: true,
      data: activeTheme
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get single festival theme
exports.getFestivalTheme = async (req, res) => {
  try {
    const theme = await FestivalTheme.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!theme) {
      return res.status(404).json({
        success: false,
        message: 'Festival theme not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: theme
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Create new festival theme
exports.createFestivalTheme = async (req, res) => {
  try {
    // If this theme is set to active, deactivate all others
    if (req.body.isActive) {
      await FestivalTheme.updateMany({}, { isActive: false });
    }
    
    const theme = await FestivalTheme.create({
      ...req.body,
      createdBy: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: theme
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update festival theme
exports.updateFestivalTheme = async (req, res) => {
  try {
    let theme = await FestivalTheme.findById(req.params.id);
    
    if (!theme) {
      return res.status(404).json({
        success: false,
        message: 'Festival theme not found'
      });
    }
    
    // If this theme is set to active, deactivate all others
    if (req.body.isActive) {
      await FestivalTheme.updateMany({ _id: { $ne: req.params.id } }, { isActive: false });
    }
    
    theme = await FestivalTheme.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      data: theme
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Delete festival theme
exports.deleteFestivalTheme = async (req, res) => {
  try {
    const theme = await FestivalTheme.findById(req.params.id);
    
    if (!theme) {
      return res.status(404).json({
        success: false,
        message: 'Festival theme not found'
      });
    }
    
    await FestivalTheme.findByIdAndDelete(req.params.id);
    
    res.status(200).json({
      success: true,
      message: 'Festival theme deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Toggle festival theme status
exports.toggleFestivalTheme = async (req, res) => {
  try {
    const theme = await FestivalTheme.findById(req.params.id);
    
    if (!theme) {
      return res.status(404).json({
        success: false,
        message: 'Festival theme not found'
      });
    }
    
    if (theme.isActive) {
      // Deactivate this theme
      theme.isActive = false;
    } else {
      // Deactivate all other themes first
      await FestivalTheme.updateMany({ _id: { $ne: req.params.id } }, { isActive: false });
      // Activate this theme
      theme.isActive = true;
    }
    
    await theme.save();
    
    res.status(200).json({
      success: true,
      data: theme
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
