import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, default: '' },
    photoUrl: { type: String, default: '' },
    firebaseUid: { type: String, required: true, unique: true, index: true },
    authProvider: { type: String, enum: ['GOOGLE', 'EMAIL'], required: true },
    plan: { type: String, enum: ['FREE', 'PREMIUM'], default: 'FREE' },
  },
  { timestamps: true },
);
export const User = mongoose.model('User', userSchema);
