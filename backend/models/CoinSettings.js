
const mongoose = require('mongoose');

const CoinSettingsSchema = new mongoose.Schema({
  shareReward: {
    type: Number,
    default: 1
  },
  commentReward: {
    type: Number,
    default: 1
  },
  ebookPurchaseReward: {
    type: Number,
    default: 5
  },
  ebookSaleReward: {
    type: Number,
    default: 5
  },
  minimumWithdrawal: {
    type: Number,
    default: 100
  },
  withdrawalFee: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CoinSettings', CoinSettingsSchema);
