const mongoose = require('mongoose');

const CoinPackageSchema = new mongoose.Schema({
	name: {
		type: String,
		required: true,
		trim: true
	},
	coins: {
		type: Number,
		required: true,
		min: 1
	},
	priceUSD: {
		type: Number,
		required: true,
		min: 0
	},
	status: {
		type: String,
		enum: ['active', 'inactive'],
		default: 'active'
	},
	createdAt: {
		type: Date,
		default: Date.now
	}
});

module.exports = mongoose.model('CoinPackage', CoinPackageSchema);

