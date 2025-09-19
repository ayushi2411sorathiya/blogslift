const mongoose = require('mongoose');

const FestivalThemeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: false
  },
  theme: {
    primaryColor: { type: String, default: '#9b87f5' },
    secondaryColor: { type: String, default: '#f59e0b' },
    accentColor: { type: String, default: '#10b981' },
    backgroundColor: { type: String, default: '#ffffff' },
    textColor: { type: String, default: '#000000' }
  },
  hero: {
    title: { type: String, required: true },
    subtitle: { type: String },
    description: { type: String },
    backgroundImage: { type: String },
    buttonText: { type: String },
    buttonUrl: { type: String }
  },
  content: {
    announcement: { type: String },
    specialMessage: { type: String },
    featuredImage: { type: String }
  },
  decorations: {
    showBanner: { type: Boolean, default: true },
    showConfetti: { type: Boolean, default: false },
    showSpecialEffects: { type: Boolean, default: false }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// Index for active themes and date ranges
FestivalThemeSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('FestivalTheme', FestivalThemeSchema);
