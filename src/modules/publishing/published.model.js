import mongoose from 'mongoose';

const publishedSchema = new mongoose.Schema({
  websiteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Website', required: true, index: true },
  slug: { type: String, required: true },
  version: { type: Number, required: true },
  title: { type: String, required: true },
  showBranding: { type: Boolean, default: true },
  document: { type: mongoose.Schema.Types.Mixed, required: true },
  isPublished: { type: Boolean, default: true },
  publishedAt: { type: Date, default: Date.now },
});
publishedSchema.index({ websiteId: 1, version: 1 }, { unique: true });
// Only one live snapshot per slug; older snapshots are kept (immutable) but marked unpublished.
publishedSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { isPublished: true } });
export const PublishedWebsite = mongoose.model('PublishedWebsite', publishedSchema);
