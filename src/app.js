import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { logger } from './utils/logger.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import templateRoutes from './modules/templates/template.routes.js';
import websiteRoutes from './modules/websites/website.routes.js';
import publishingRoutes from './modules/publishing/publishing.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';
import mediaRoutes from './modules/media/media.routes.js';
import musicRoutes from './modules/music/music.routes.js';
import publicRoutes from './modules/public/public.routes.js';
import siteRoutes from './modules/public/site.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // behind Render's proxy; needed for correct client IPs / rate limits
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(pinoHttp({ logger }));
  app.use(cors({
    origin: (origin, cb) => cb(null, !origin || env.corsOrigins.includes(origin)),
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  }));
  app.use(express.json({ limit: '256kb' }));

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  const api = express.Router();
  api.use(rateLimit({ windowMs: 15 * 60_000, limit: 600, standardHeaders: true, legacyHeaders: false }));
  const strict = rateLimit({ windowMs: 15 * 60_000, limit: 60, standardHeaders: true, legacyHeaders: false });

  api.use('/auth', strict, authRoutes);
  api.use('/users', userRoutes);
  api.use('/templates', templateRoutes);
  api.use('/websites', websiteRoutes);
  api.use('/websites', publishingRoutes);
  api.use('/websites', analyticsRoutes);
  api.use('/media', strict, mediaRoutes);
  api.use('/music', musicRoutes);
  api.use('/public', publicRoutes);
  app.use('/api/v1', api);
  app.use('/', siteRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
