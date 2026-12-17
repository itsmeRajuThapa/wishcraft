import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';

const list = (v) =>
  v ? v.split(',').map((s) => s.trim()).filter(Boolean) : [];

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),

  mongoUri: process.env.MONGODB_URI,

  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  corsOrigins: list(process.env.CORS_ORIGINS),

  publicBaseUrl: (
    process.env.PUBLIC_BASE_URL ?? 'https://wishcraft.app'
  ).replace(/\/$/, ''),

  analyticsSalt: process.env.ANALYTICS_SALT ?? 'dev-salt',

  isProd: process.env.NODE_ENV === 'production',
};

/** Called by server.js only */
export function assertRequiredEnv() {
  const missing = [];

  if (!env.mongoUri) missing.push('MONGODB_URI');

  if (!env.cloudinary.cloudName) {
    missing.push('CLOUDINARY_CLOUD_NAME');
  }

  if (!env.cloudinary.apiKey) {
    missing.push('CLOUDINARY_API_KEY');
  }

  if (!env.cloudinary.apiSecret) {
    missing.push('CLOUDINARY_API_SECRET');
  }

  const firebaseCredentials = [
    env.firebase.projectId,
    env.firebase.clientEmail,
    env.firebase.privateKey,
  ];

  const hasAnyFirebaseCredential = firebaseCredentials.some(Boolean);
  const hasAllFirebaseCredentials = firebaseCredentials.every(Boolean);

  if (hasAnyFirebaseCredential && !hasAllFirebaseCredentials) {
    missing.push('Complete Firebase credentials (PROJECT_ID, CLIENT_EMAIL, PRIVATE_KEY)');
  }

  if (env.isProd && !hasAllFirebaseCredentials) {
    missing.push('FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY');
  }

  if (env.isProd && env.corsOrigins.length === 0) {
    missing.push('CORS_ORIGINS');
  }

  if (env.isProd && env.analyticsSalt === 'dev-salt') {
    missing.push('ANALYTICS_SALT (use a secure production value)');
  }

  if (missing.length) {
    throw new Error(
      `Missing or invalid environment configuration: ${missing.join(', ')}`
    );
  }
}
