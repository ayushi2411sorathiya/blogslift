
const mongoose = require('mongoose');

const EbookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    trim: true
  },
  coverImage: {
    type: String,
    required: [true, 'Please add a cover image']
  },
  pdfUrl: {
    type: String,
    required: [true, 'Please add a document file']
  },
  fileUrl: {
    type: String
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'txt'],
    default: 'pdf'
  },
  originalFileName: {
    type: String
  },
  fileSize: {
    type: Number
  },
  price: {
    type: Number,
    required: [true, 'Please add a price in USD'],
    min: [1, 'Price must be at least $1']
  },
  categoryId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Category',
    required: true
  },
  authorId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  authorName: {
    type: String,
    required: true
  },
  authorImage: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Ebook', EbookSchema);
