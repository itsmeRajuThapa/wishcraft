import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  websiteId: { type: mongoose.Schema.Types.ObjectId, required: true },
  event: { type: String, enum: ['VIEW'], default: 'VIEW' },
  visitorHash: { type: String }, // salted hash; no raw IP is stored
  createdAt: { type: Date, default: Date.now },
});
analyticsSchema.index({ websiteId: 1, createdAt: -1 });
export const WebsiteAnalytics = mongoose.model('WebsiteAnalytics', analyticsSchema);
