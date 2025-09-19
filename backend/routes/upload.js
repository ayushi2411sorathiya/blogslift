const express = require('express');
const { uploadImage, uploadMultipleImages, uploadPDF, uploadProfileImage } = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer config for document uploads
const documentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploadsPDF'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const documentUpload = multer({ 
  storage: documentStorage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: function (req, file, cb) {
    // Allow specific file types
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
      'application/vnd.ms-powerpoint', // .ppt
      'text/plain' // .txt
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, PPT, PPTX, and TXT files are allowed.'), false);
    }
  }
});

// POST /api/upload/document - Upload any supported document type
router.post('/document', protect, documentUpload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ 
      success: false, 
      message: 'No file uploaded' 
    });
  }
  
  // Determine file type
  const fileExtension = path.extname(req.file.originalname).toLowerCase();
  let fileType = 'pdf'; // default
  
  if (fileExtension === '.docx' || fileExtension === '.doc') {
    fileType = 'docx';
  } else if (fileExtension === '.pptx' || fileExtension === '.ppt') {
    fileType = fileExtension === '.pptx' ? 'pptx' : 'ppt';
  } else if (fileExtension === '.txt') {
    fileType = 'txt';
  }
  
  res.json({ 
    success: true, 
    data: {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      fileType: fileType,
      url: `/uploadsPDF/${req.file.filename}`
    }
  });
});

// POST /api/upload/pdf - Keep for backward compatibility
router.post('/pdf', protect, documentUpload.single('pdf'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  res.json({ 
    success: true, 
    data: {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      fileType: 'pdf',
      url: `/uploadsPDF/${req.file.filename}`
    }
  });
});

// GET /api/upload/document-list
router.get('/document-list', protect, (req, res) => {
  const dir = path.join(__dirname, '../uploadsPDF');
  fs.readdir(dir, (err, files) => {
    if (err) return res.status(500).json({ success: false, message: 'Failed to list documents' });
    res.json({ success: true, files });
  });
});

// GET /api/upload/pdf-list - Keep for backward compatibility
router.get('/pdf-list', (req, res) => {
  const dir = path.join(__dirname, '../uploadsPDF');
  fs.readdir(dir, (err, files) => {
    if (err) return res.status(500).json({ success: false, message: 'Failed to list PDFs' });
    res.json({ success: true, files });
  });
});

// Upload single image
router.post('/image', protect, (req, res) => {
  uploadImage(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File too large. Maximum size is 5MB.'
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Upload failed'
      });
    }
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`
      }
    });
  });
});

// Upload multiple images
router.post('/images', protect, (req, res) => {
  uploadMultipleImages(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'One or more files are too large. Maximum size is 5MB per file.'
        });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          success: false,
          message: 'Too many files. Maximum is 10 files.'
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Upload failed'
      });
    }
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }
    
    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      url: `/uploads/${file.filename}`
    }));
    
    res.status(200).json({
      success: true,
      data: uploadedFiles
    });
  });
});

// Upload profile image
router.post('/profile-image', protect, (req, res) => {
  uploadProfileImage(req, res, (err) => {
    if (err) {
      console.error('Profile image upload error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File too large. Maximum size is 5MB.'
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Profile image upload failed'
      });
    }
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No profile image uploaded'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`
      }
    });
  });
});

module.exports = router; 