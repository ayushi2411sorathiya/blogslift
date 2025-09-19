
const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  blogId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Blog',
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
  userImage: {
    type: String
  },
  content: {
    type: String,
    required: [true, 'Please add comment content'],
    trim: true
  },
  reported: {
    type: Boolean,
    default: false
  },
  approved: {
    type: Boolean,
    default: true
  },
  reportReason: {
    type: String
  },
  reportedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  reportedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Comment', CommentSchema);
