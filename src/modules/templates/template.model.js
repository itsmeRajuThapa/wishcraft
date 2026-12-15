import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema(
  {
    templateId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    thumbnail: { type: String, default: '' },
    description: { type: String, default: '' },
    features: { type: [String], default: [] },
    isPremium: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
    order: { type: Number, default: 0 },
    defaultDocument: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
export const Template = mongoose.model('Template', templateSchema);
