import { connectDb } from '../../config/db.js';
import { assertRequiredEnv } from '../../config/env.js';
import { documentSchema } from '../../utils/documentSchema.js';
import mongoose from 'mongoose';
import { Template } from './template.model.js';
import { templates } from './seed.data.js';

assertRequiredEnv();
await connectDb();
for (const t of templates) {
  documentSchema.parse(t.defaultDocument); // fail loudly if a template violates the schema
  await Template.updateOne({ templateId: t.templateId }, { $set: t }, { upsert: true });
  console.log('seeded', t.templateId);
}
await mongoose.disconnect();
