import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate, idParams } from '../../middleware/validate.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { findOwned } from '../websites/website.service.js';
import { WebsiteAnalytics } from './analytics.model.js';

const router = Router();
router.use(requireAuth);

router.get('/:id/analytics', validate({ params: idParams }), asyncHandler(async (req, res) => {
  const site = await findOwned(req.params.id, req.user._id);
  const since = new Date(Date.now() - 30 * 864e5);
  const [views, unique, last30] = await Promise.all([
    WebsiteAnalytics.countDocuments({ websiteId: site._id }),
    WebsiteAnalytics.distinct('visitorHash', { websiteId: site._id }),
    WebsiteAnalytics.countDocuments({ websiteId: site._id, createdAt: { $gte: since } }),
  ]);
  res.json({ data: { views, uniqueVisitors: unique.length, viewsLast30Days: last30 } });
}));

export default router;
