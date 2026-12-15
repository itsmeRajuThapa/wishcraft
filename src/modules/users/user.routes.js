import { Router } from 'express';
import { z } from 'zod';
import { firebaseAuth } from '../../config/firebase.js';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { logger } from '../../utils/logger.js';
import { Website } from '../websites/website.model.js';
import { FREE_PUBLISH_LIMIT, deleteWebsiteCascade } from '../websites/website.service.js';
import { Media } from '../media/media.model.js';
import { deleteCloudinaryAssets } from '../media/media.service.js';
import { User } from './user.model.js';

export const toUserDto = async (u) => ({
  id: String(u._id), name: u.name, email: u.email, photoUrl: u.photoUrl, plan: u.plan,
  publishedCount: await Website.countDocuments({ userId: u._id, status: 'PUBLISHED' }),
  publishedLimit: u.plan === 'FREE' ? FREE_PUBLISH_LIMIT : null,
});

const router = Router();
router.use(requireAuth);

router.get('/me', asyncHandler(async (req, res) => res.json({ data: await toUserDto(req.user) })));

router.patch('/me', asyncHandler(async (req, res) => {
  const body = z.object({ name: z.string().trim().min(1).max(120).transform((s) => s.replace(/[<>]/g, '')) }).parse(req.body);
  req.user.name = body.name;
  await req.user.save();
  res.json({ data: await toUserDto(req.user) });
}));

router.delete('/me', asyncHandler(async (req, res) => {
  const sites = await Website.find({ userId: req.user._id });
  for (const w of sites) await deleteWebsiteCascade(w);
  const leftovers = await Media.find({ userId: req.user._id });
  await deleteCloudinaryAssets(leftovers.map((m) => m.publicId));
  await Media.deleteMany({ userId: req.user._id });
  await User.deleteOne({ _id: req.user._id });
  try { await firebaseAuth().deleteUser(req.user.firebaseUid); }
  catch (err) { logger.warn({ err }, 'firebase user delete failed'); }
  res.status(204).end();
}));

export default router;
