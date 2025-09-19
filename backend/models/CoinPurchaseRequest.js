const mongoose = require('mongoose');

const CoinPurchaseRequestSchema = new mongoose.Schema({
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
	packageId: {
		type: mongoose.Schema.ObjectId,
		ref: 'CoinPackage',
		required: true
	},
	coins: {
		type: Number,
		required: true
	},
	priceUSD: {
		type: Number,
		required: true
	},
	status: {
		type: String,
		enum: ['pending', 'approved', 'rejected'],
		default: 'pending'
	},
	notes: String,
	processedAt: Date,
	createdAt: {
		type: Date,
		default: Date.now
	}
});

module.exports = mongoose.model('CoinPurchaseRequest', CoinPurchaseRequestSchema);

