import crypto from 'node:crypto';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { SLUG_RE } from '../../utils/slug.js';
import { PublishedWebsite } from '../publishing/published.model.js';
import { WebsiteAnalytics } from '../analytics/analytics.model.js';
import { renderNotFound, renderSite } from './site.render.js';

const router = Router();

// Public, server-rendered page for a published website: https://<api-host>/<slug>
router.get('/:slug', asyncHandler(async (req, res) => {
  const slug = String(req.params.slug).toLowerCase();
  const nonce = crypto.randomBytes(16).toString('base64');
  // Strict CSP for this page only: our own inline script (by nonce), Cloudinary media, Google Fonts.
  res.set('Content-Security-Policy', [
    "default-src 'none'",
    "img-src https://res.cloudinary.com data:",
    "media-src https://res.cloudinary.com https:",
    "style-src 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    `script-src 'nonce-${nonce}'`,
    "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'",
  ].join('; '));
  res.type('html');

  const snap = (slug.length <= 40 && SLUG_RE.test(slug))
    ? await PublishedWebsite.findOne({ slug, isPublished: true }).lean()
    : null;
  if (!snap) return res.status(404).send(renderNotFound());

  const visitorHash = crypto.createHash('sha256').update(`${env.analyticsSalt}|${req.ip}|${req.get('user-agent') ?? ''}`).digest('hex').slice(0, 32);
  WebsiteAnalytics.create({ websiteId: snap.websiteId, event: 'VIEW', visitorHash }).catch(() => {});

  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.send(renderSite(snap, { nonce, url: `${env.publicBaseUrl}/${snap.slug}` }));
}));

export default router;
