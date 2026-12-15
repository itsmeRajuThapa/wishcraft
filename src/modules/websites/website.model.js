import mongoose from 'mongoose';

const websiteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    templateId: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String },
    type: { type: String, required: true },
    status: { type: String, enum: ['DRAFT', 'PUBLISHED', 'UNPUBLISHED'], default: 'DRAFT' },
    document: { type: mongoose.Schema.Types.Mixed, required: true },
    publishedVersion: { type: Number, default: 0 },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);
websiteSchema.index({ userId: 1, updatedAt: -1 });
// A slug belongs to exactly one website; drafts without a slug are not constrained.
websiteSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: 'string' } } });
export const Website = mongoose.model('Website', websiteSchema);
