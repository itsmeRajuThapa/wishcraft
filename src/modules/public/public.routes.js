import crypto from 'node:crypto';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { SLUG_RE } from '../../utils/slug.js';
import { PublishedWebsite } from '../publishing/published.model.js';
import { WebsiteAnalytics } from '../analytics/analytics.model.js';

const router = Router();

// Public: returns ONLY the live, immutable snapshot. Never touches drafts.
router.get('/:slug', asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  if (slug.length > 40 || !SLUG_RE.test(slug)) throw AppError.notFound('Website not found.');
  const snap = await PublishedWebsite.findOne({ slug, isPublished: true }).lean();
  if (!snap) throw AppError.notFound('Website not found.');

  const visitorHash = crypto.createHash('sha256').update(`${env.analyticsSalt}|${req.ip}|${req.get('user-agent') ?? ''}`).digest('hex').slice(0, 32);
  WebsiteAnalytics.create({ websiteId: snap.websiteId, event: 'VIEW', visitorHash }).catch(() => {});

  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({ data: {
    slug: snap.slug, title: snap.title, showBranding: snap.showBranding,
    publishedAt: snap.publishedAt, document: snap.document,
  } });
}));

export default router;
