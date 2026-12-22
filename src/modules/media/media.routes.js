import { Router } from 'express';
import { z } from 'zod';
import cloudinary from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate, idParams } from '../../middleware/validate.middleware.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Website } from '../websites/website.model.js';
import { Media } from './media.model.js';
import { MEDIA_RULES, deleteCloudinaryAssets, userFolder } from './media.service.js';

const router = Router();
router.use(requireAuth);
const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const resourceType = z.enum(['image', 'video']).default('image');

router.post('/signature', validate({ body: z.object({ websiteId: objectId, resourceType }) }), asyncHandler(async (req, res) => {
  if (!(await Website.exists({ _id: req.body.websiteId, userId: req.user._id }))) throw AppError.notFound('Website not found.');
  const type = req.body.resourceType;
  // Sign ONLY what the client sends: timestamp + folder. Format/size are verified after upload.
  const params = { timestamp: Math.round(Date.now() / 1000), folder: userFolder(req.user._id) };
  const signature = cloudinary.utils.api_sign_request(params, env.cloudinary.apiSecret);
  res.json({ data: {
    cloudName: env.cloudinary.cloudName, apiKey: env.cloudinary.apiKey, signature, ...params,
    resourceType: type, maxBytes: MEDIA_RULES[type].maxBytes,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.cloudinary.cloudName}/${type}/upload`,
  } });
}));

router.post('/', validate({ body: z.object({ websiteId: objectId, publicId: z.string().min(1).max(300), resourceType }) }), asyncHandler(async (req, res) => {
  const { websiteId, publicId } = req.body;
  const type = req.body.resourceType;
  const rules = MEDIA_RULES[type];
  if (!publicId.startsWith(`${userFolder(req.user._id)}/`)) throw AppError.forbidden('Invalid upload.');
  if (!(await Website.exists({ _id: websiteId, userId: req.user._id }))) throw AppError.notFound('Website not found.');

  let asset;
  try { asset = await cloudinary.api.resource(publicId, { resource_type: type }); }
  catch { throw AppError.badRequest('Upload not found.', 'UPLOAD_NOT_FOUND'); }
  if (!rules.formats.includes(asset.format) || asset.bytes > rules.maxBytes) {
    await deleteCloudinaryAssets([{ publicId, type }]);
    throw AppError.badRequest(type === 'video'
      ? 'Videos must be MP4, MOV or WebM and under 50 MB.'
      : 'Images must be JPG, PNG or WebP and under 8 MB.', 'INVALID_MEDIA');
  }
  const media = await Media.findOneAndUpdate(
    { publicId },
    { userId: req.user._id, websiteId, publicId, url: asset.secure_url, bytes: asset.bytes, type },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  res.status(201).json({ data: { id: String(media._id), url: media.url, publicId, type } });
}));

router.delete('/:id', validate({ params: idParams }), asyncHandler(async (req, res) => {
  const media = await Media.findOne({ _id: req.params.id, userId: req.user._id });
  if (!media) throw AppError.notFound('File not found.');
  const site = await Website.findOne({ _id: media.websiteId, userId: req.user._id }).lean();
  if (site && JSON.stringify(site.document).includes(media.url)) throw AppError.conflict('This file is still used by your website.', 'MEDIA_IN_USE');
  await deleteCloudinaryAssets([media]);
  await media.deleteOne();
  res.status(204).end();
}));
router.delete('/:id', validate({ params: idParams }), asyncHandler(async (req, res) => {
  const website = await findOwned(req.params.id, req.user._id);
  await deleteWebsiteCascade(website);
  res.status(204).end();
}));
export default router;