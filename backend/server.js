
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');
const path = require('path');
const fs = require('fs');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Environment variables
const PORT = process.env.PORT || 5000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const CLIENT_URL = process.env.CLIENT_URL || 'http://192.168.26.229:8080' ||'http://localhost:8080';

// Ensure uploads directories exist
const uploadsDir = path.join(__dirname, 'uploads');
const uploadsPDFDir = path.join(__dirname, 'uploadsPDF');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory');
}

if (!fs.existsSync(uploadsPDFDir)) {
  fs.mkdirSync(uploadsPDFDir, { recursive: true });
  console.log('Created uploadsPDF directory');
}

// Route files
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const userProfileRoutes = require('./routes/userProfile');
const blogRoutes = require('./routes/blogs');
const ebookRoutes = require('./routes/ebooks');
const categoryRoutes = require('./routes/categories');
const commentRoutes = require('./routes/comments');
const adRoutes = require('./routes/ads');
const coinRoutes = require('./routes/coins');
const uploadRoutes = require('./routes/upload');
const settingsRouter = require('./routes/settings');
const notificationRoutes = require('./routes/notifications');
const festivalThemeRoutes = require('./routes/festivalTheme');
const faqRoutes = require('./routes/faq');
const contactRoutes = require('./routes/contact');
const quizRoutes = require('./routes/quiz');
const adminRoutes = require('./routes/admin');
const searchRoutes = require('./routes/search');

// Ensure settingUploads folder exists
const settingUploadsDir = path.join(__dirname, 'settingUploads');
if (!fs.existsSync(settingUploadsDir)) {
  fs.mkdirSync(settingUploadsDir);
}

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors({
  origin: [CLIENT_URL, 'http://localhost:3000', 'http://localhost:8080', 'http://192.168.26.229:8080'],
  credentials: true
}));

// Set static folders
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploadsPDF', express.static(path.join(__dirname, 'uploadsPDF')));
app.use('/settingUploads', express.static(settingUploadsDir));

// Health check endpoint
app.get('/api/health', (req, res) => {
  const uploadsExists = fs.existsSync(uploadsDir);
  const uploadsPDFExists = fs.existsSync(uploadsPDFDir);
  const uploadsFiles = uploadsExists ? fs.readdirSync(uploadsDir) : [];
  const uploadsPDFFiles = uploadsPDFExists ? fs.readdirSync(uploadsPDFDir) : [];
  
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    baseUrl: BASE_URL,
    clientUrl: CLIENT_URL,
    uploadsDir: uploadsDir,
    uploadsExists: uploadsExists,
    uploadsFileCount: uploadsFiles.length,
    uploadsFiles: uploadsFiles.slice(0, 10), // Show first 10 files
    uploadsPDFDir: uploadsPDFDir,
    uploadsPDFExists: uploadsPDFExists,
    uploadsPDFFileCount: uploadsPDFFiles.length,
    uploadsPDFFiles: uploadsPDFFiles.slice(0, 10) // Show first 10 files
  });
});

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/user-profile', userProfileRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/ebooks', ebookRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/coins', coinRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/settings', settingsRouter);
app.use('/api/notifications', notificationRoutes);
app.use('/api/festival-themes', festivalThemeRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/search', searchRoutes);

// Error handler middleware
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Client URL: ${CLIENT_URL}`);
  console.log(`Uploads directory: ${uploadsDir}`);
  console.log(`UploadsPDF directory: ${uploadsPDFDir}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
