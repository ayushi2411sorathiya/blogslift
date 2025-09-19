
const mongoose = require('mongoose');

const AdSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true
  },
  imageUrl: {
    type: String,
    required: [true, 'Please add an image URL']
  },
  targetUrl: {
    type: String,
    required: [true, 'Please add a target URL']
  },
  position: {
    type: String,
    enum: ['sidebar', 'in-content', 'homepage', 'blog-detail'],
    required: [true, 'Please specify ad position']
  },
  active: {
    type: Boolean,
    default: true
  },
  startDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Ad', AdSchema);
