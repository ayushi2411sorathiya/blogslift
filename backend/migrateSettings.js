const mongoose = require('mongoose');
const Settings = require('./models/Settings');
require('./config/db');

async function migrateSettings() {
  try {
    console.log('Starting settings migration...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/radiant-blog-oasis');
    console.log('Connected to MongoDB');
    
    // Find all settings documents
    const settings = await Settings.find({});
    console.log(`Found ${settings.length} settings documents`);
    
    for (const setting of settings) {
      let needsUpdate = false;
      const updateData = {};
      
      // Fix footer.links if it's a string
      if (setting.footer && typeof setting.footer.links === 'string') {
        try {
          const parsedLinks = JSON.parse(setting.footer.links);
          updateData['footer.links'] = parsedLinks.links || [];
          needsUpdate = true;
          console.log('Fixed footer.links from string to array');
        } catch (e) {
          console.log('Could not parse footer.links, setting to empty array');
          updateData['footer.links'] = [];
          needsUpdate = true;
        }
      }
      
      // Fix any other string fields that should be objects/arrays
      if (setting.social && typeof setting.social === 'string') {
        try {
          updateData.social = JSON.parse(setting.social);
          needsUpdate = true;
          console.log('Fixed social from string to object');
        } catch (e) {
          updateData.social = {};
          needsUpdate = true;
        }
      }
      
      if (setting.appearance && typeof setting.appearance === 'string') {
        try {
          updateData.appearance = JSON.parse(setting.appearance);
          needsUpdate = true;
          console.log('Fixed appearance from string to object');
        } catch (e) {
          updateData.appearance = {};
          needsUpdate = true;
        }
      }
      
      if (setting.hero && typeof setting.hero === 'string') {
        try {
          updateData.hero = JSON.parse(setting.hero);
          needsUpdate = true;
          console.log('Fixed hero from string to object');
        } catch (e) {
          updateData.hero = {};
          needsUpdate = true;
        }
      }
      
      if (setting.statistics && typeof setting.statistics === 'string') {
        try {
          updateData.statistics = JSON.parse(setting.statistics);
          needsUpdate = true;
          console.log('Fixed statistics from string to object');
        } catch (e) {
          updateData.statistics = {};
          needsUpdate = true;
        }
      }
      
      if (setting.pages && typeof setting.pages === 'string') {
        try {
          updateData.pages = JSON.parse(setting.pages);
          needsUpdate = true;
          console.log('Fixed pages from string to object');
        } catch (e) {
          updateData.pages = {};
          needsUpdate = true;
        }
      }
      
      if (setting.security && typeof setting.security === 'string') {
        try {
          updateData.security = JSON.parse(setting.security);
          needsUpdate = true;
          console.log('Fixed security from string to object');
        } catch (e) {
          updateData.security = {};
          needsUpdate = true;
        }
      }
      
      if (setting.features && typeof setting.features === 'string') {
        try {
          updateData.features = JSON.parse(setting.features);
          needsUpdate = true;
          console.log('Fixed features from string to object');
        } catch (e) {
          updateData.features = {};
          needsUpdate = true;
        }
      }
      
      if (setting.seo && typeof setting.seo === 'string') {
        try {
          updateData.seo = JSON.parse(setting.seo);
          needsUpdate = true;
          console.log('Fixed seo from string to object');
        } catch (e) {
          updateData.seo = {};
          needsUpdate = true;
        }
      }
      
      // Update the document if needed
      if (needsUpdate) {
        await Settings.updateOne(
          { _id: setting._id },
          { $set: updateData }
        );
        console.log(`Updated settings document ${setting._id}`);
      }
    }
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateSettings(); 