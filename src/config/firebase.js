
import {
  initializeApp,
  getApps,
  cert,
} from 'firebase-admin/app';

import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

export function firebaseApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const { projectId, clientEmail, privateKey } = env.firebase;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Missing Firebase environment variables');
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

export const firebaseAuth = () => {
  firebaseApp();
  return getAuth();
};
