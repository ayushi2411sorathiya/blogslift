
const mongoose = require('mongoose');

const EbookRequestSchema = new mongoose.Schema({
  ebookId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Ebook',
    required: true
  },
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  userEmail: {
    type: String,
    required: true
  },
  message: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  contacted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('EbookRequest', EbookRequestSchema);
