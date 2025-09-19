const Settings = require('../models/Settings');
const path = require('path');

// GET /api/settings
// backend/controllers/settingsController.js
exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    console.error('Error in getSettings:', error);
    
    // If there's a schema error, try to delete and recreate settings
    if (error.message.includes('Cannot create property') || error.message.includes('links')) {
      try {
        console.log('Attempting to fix corrupted settings data...');
        await Settings.deleteMany({});
        const newSettings = await Settings.create({});
        console.log('Successfully recreated settings document');
        res.json({ success: true, data: newSettings });
        return;
      } catch (recreateError) {
        console.error('Failed to recreate settings:', recreateError);
      }
    }
    
    res.status(500).json({ success: false, message: 'Failed to fetch settings', error: error.message });
  }
};

// PUT /api/settings
exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    
    // Handle file uploads
    const files = req.files || {};
    let updateData = {};
    
    // Parse JSON strings for each section
    const sections = [
      'site', 'appearance', 'social', 'footer', 'security', 
      'hero', 'statistics', 'pages', 'features', 'seo'
    ];
    
    sections.forEach((section) => {
      if (req.body[section]) {
        try {
          updateData[section] = JSON.parse(req.body[section]);
        } catch (e) {
          updateData[section] = req.body[section];
        }
      }
    });
    
    // Handle file fields
    if (files['logoLight']) {
      updateData.site = updateData.site || {};
      updateData.site.logo = updateData.site.logo || {};
      updateData.site.logo.light = files['logoLight'][0].filename;
    }
    if (files['logoDark']) {
      updateData.site = updateData.site || {};
      updateData.site.logo = updateData.site.logo || {};
      updateData.site.logo.dark = files['logoDark'][0].filename;
    }
    if (files['favicon']) {
      updateData.site = updateData.site || {};
      updateData.site.favicon = files['favicon'][0].filename;
    }
    if (files['footerLogo']) {
      updateData.site = updateData.site || {};
      updateData.site.footerLogo = files['footerLogo'][0].filename;
    }
    if (files['heroBackground']) {
      updateData.hero = updateData.hero || {};
      updateData.hero.backgroundImage = files['heroBackground'][0].filename;
    }
    if (files['ogImage']) {
      updateData.seo = updateData.seo || {};
      updateData.seo.ogImage = files['ogImage'][0].filename;
    }
    
    // Merge deeply with existing settings
    const merged = deepMerge(settings.toObject(), updateData);
    await Settings.updateOne({ _id: settings._id }, merged);
    const updated = await Settings.findOne();
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error in updateSettings:', error);
    res.status(500).json({ success: false, message: 'Failed to update settings', error: error.message });
  }
};

// Deep merge utility
function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key]
    ) {
      target[key] = deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
} 