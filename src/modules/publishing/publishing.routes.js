import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate, idParams } from '../../middleware/validate.middleware.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { documentSchema, prepareForPublish } from '../../utils/documentSchema.js';
import { normalizeSlug, validateSlug } from '../../utils/slug.js';
import { logger } from '../../utils/logger.js';
import { Website } from '../websites/website.model.js';
import { FREE_PUBLISH_LIMIT, findOwned, toSummary } from '../websites/website.service.js';
import { Media } from '../media/media.model.js';
import { pruneUnusedMedia } from '../media/media.service.js';
import { PublishedWebsite } from './published.model.js';

const router = Router();
router.use(requireAuth);

router.post('/:id/publish', validate({ params: idParams, body: z.object({ slug: z.string().transform(normalizeSlug) }) }),
asyncHandler(async (req, res) => {
  const { slug } = req.body;
  const slugError = validateSlug(slug);
  if (slugError) throw AppError.badRequest(slugError, 'INVALID_SLUG');

  const website = await findOwned(req.params.id, req.user._id);

  // Re-validate the stored draft on the server; never trust that it was valid when saved.
  const parsed = documentSchema.safeParse(website.document);
  if (!parsed.success) throw AppError.badRequest('Your website has invalid content. Open the editor and review it.', 'INVALID_DOCUMENT');
  const { issues, document } = prepareForPublish(parsed.data);
  if (issues.length) throw AppError.badRequest(issues.join(' '), 'PUBLISH_CHECK_FAILED', issues);

  if (req.user.plan === 'FREE' && website.status !== 'PUBLISHED') {
    const live = await Website.countDocuments({ userId: req.user._id, status: 'PUBLISHED' });
    if (live >= FREE_PUBLISH_LIMIT) {
      throw AppError.forbidden('The Free plan includes one published website. Unpublish another site first.', 'PLAN_LIMIT');
    }
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const taken = await Website.exists({ slug, _id: { $ne: website._id } }).session(session);
      if (taken) throw AppError.conflict('That link is already taken. Try another one.', 'SLUG_TAKEN');
      const version = website.publishedVersion + 1;
      await PublishedWebsite.updateMany({ websiteId: website._id, isPublished: true }, { isPublished: false }, { session });
      await PublishedWebsite.create([{
        websiteId: website._id, slug, version, title: website.title, document,
        showBranding: req.user.plan === 'FREE', isPublished: true, publishedAt: new Date(),
      }], { session });
      website.set({ slug, status: 'PUBLISHED', publishedVersion: version, publishedAt: new Date() });
      await website.save({ session });
    });
  } catch (err) {
    if (err?.code === 11000) throw AppError.conflict('That link is already taken. Try another one.', 'SLUG_TAKEN');
    throw err;
  } finally {
    await session.endSession();
  }

  pruneUnusedMedia(website, Media, PublishedWebsite).catch((err) => logger.warn({ err }, 'prune failed'));
  res.json({ data: { publicUrl: `${env.publicBaseUrl}/${slug}`, slug, version: website.publishedVersion, website: toSummary(website) } });
}));

router.post('/:id/unpublish', validate({ params: idParams }), asyncHandler(async (req, res) => {
  const website = await findOwned(req.params.id, req.user._id);
  await PublishedWebsite.updateMany({ websiteId: website._id, isPublished: true }, { isPublished: false });
  website.status = 'UNPUBLISHED'; // slug is kept so the owner can republish at the same URL
  await website.save();
  res.json({ data: toSummary(website) });
}));

export default router;
