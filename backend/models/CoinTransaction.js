
const mongoose = require('mongoose');

const CoinTransactionSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['withdraw', 'ebook-sale', 'ebook-purchase', 'blog-share', 'admin-grant'],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  balance: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  reference: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: function() {
      return this.type === 'withdraw' ? 'pending' : 'approved';
    }
  },
  processedAt: {
    type: Date
  },
  notes: {
    type: String
  },
  approvalNote: {
    type: String
  },
  rejectionReason: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CoinTransaction', CoinTransactionSchema);
