const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  ip: String,
  userAgent: String,
  referer: String,
  clickedAt: { type: Date, default: Date.now },
});

const urlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortCode: { type: String, required: true, unique: true },
  customAlias: { type: String, default: null },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  clicks: [clickSchema],
  totalClicks: { type: Number, default: 0 },
  expiresAt: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Url', urlSchema);
