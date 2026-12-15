import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  websiteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Website', index: true },
  publicId: { type: String, required: true, unique: true },
  url: { type: String, required: true },
  type: { type: String, default: 'image' },
  bytes: { type: Number },
  createdAt: { type: Date, default: Date.now },
});
export const Media = mongoose.model('Media', mediaSchema);
