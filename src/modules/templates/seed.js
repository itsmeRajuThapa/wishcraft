import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { documentSchema } from '../../utils/documentSchema.js';
import { Template } from './template.model.js';
import { templates } from './seed.data.js';

if (!env.mongoUri) throw new Error('MONGODB_URI is missing in .env');

await mongoose.connect(env.mongoUri);
console.log('Connected to database:', mongoose.connection.name);

for (const t of templates) {
  documentSchema.parse(t.defaultDocument); // fail loudly if a template is invalid
  await Template.updateOne(
    { templateId: t.templateId },
    { $set: { ...t, isActive: true } },
    { upsert: true },
  );
  console.log('seeded', t.templateId);
}

console.log('Active templates in DB:', await Template.countDocuments({ isActive: true }));
await mongoose.disconnect();