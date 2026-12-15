
import {
  initializeApp,
  getApps,
  cert,
} from 'firebase-admin/app';

import { getAuth } from 'firebase-admin/auth';

import serviceAccount from '../../credentials/firebase-service-account.json'
  with { type: 'json' };

export function firebaseApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  return initializeApp({
    credential: cert(serviceAccount),
  });
}

export const firebaseAuth = () => {
  firebaseApp();
  return getAuth();
};
