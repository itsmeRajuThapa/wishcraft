import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { assertRequiredEnv, env } from './config/env.js';
import { firebaseApp } from './config/firebase.js';
import { logger } from './utils/logger.js';

assertRequiredEnv();
firebaseApp();
await connectDb();
createApp().listen(env.port, () => logger.info(`WishCraft API listening on :${env.port}`));
