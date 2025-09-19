const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const multer = require('multer');
const path = require('path');

// Multer config for settings uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../settingUploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + Date.now() + ext);
  }
});
const upload = multer({ storage });

// GET settings
router.get('/', settingsController.getSettings);

// PUT settings (with file upload)
router.put('/', upload.fields([
  { name: 'logoLight', maxCount: 1 },
  { name: 'logoDark', maxCount: 1 },
  { name: 'favicon', maxCount: 1 },
  { name: 'footerLogo', maxCount: 1 },
  { name: 'heroBackground', maxCount: 1 },
  { name: 'ogImage', maxCount: 1 }
]), settingsController.updateSettings);

module.exports = router; 