const mongoose = require('mongoose');

const UserPurchaseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  ebookId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Ebook',
    required: true
  },
  purchaseDate: {
    type: Date,
    default: Date.now
  },
  price: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired'],
    default: 'active'
  }
});

// Ensure a user can only purchase an eBook once
UserPurchaseSchema.index({ userId: 1, ebookId: 1 }, { unique: true });

module.exports = mongoose.model('UserPurchase', UserPurchaseSchema); 