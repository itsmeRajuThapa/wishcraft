
import mongoose from 'mongoose';
import dns from 'node:dns';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

// Use public DNS resolvers
dns.setServers(['8.8.8.8', '8.8.4.4']);

export async function connectDb() {
  mongoose.set('strictQuery', true);

  const mongoUri = env.mongoUri?.trim();

  if (!mongoUri) {
    throw new Error('MONGODB_URI is missing');
  }

  await mongoose.connect(mongoUri);

  await mongoose.syncIndexes();

  logger.info('MongoDB connected successfully');
}
