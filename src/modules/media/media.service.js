import cloudinary from '../../config/cloudinary.js';
import { logger } from '../../utils/logger.js';

const MB = 1024 * 1024;
export const MEDIA_RULES = {
  image: { formats: ['jpg', 'jpeg', 'png', 'webp'], maxBytes: 8 * MB },
  video: { formats: ['mp4', 'mov', 'webm'], maxBytes: 50 * MB },
};
export const userFolder = (userId) => `wishcraft/${userId}`;

/** Accepts public ids (treated as images) or media records ({ publicId, type }). Best effort. */
export async function deleteCloudinaryAssets(items) {
  const byType = { image: [], video: [] };
  for (const it of items) {
    if (typeof it === 'string') byType.image.push(it);
    else byType[it.type === 'video' ? 'video' : 'image'].push(it.publicId);
  }
  for (const [type, ids] of Object.entries(byType)) {
    if (!ids.length) continue;
    try { await cloudinary.api.delete_resources(ids, { resource_type: type }); }
    catch (err) { logger.warn({ err, type }, 'cloudinary delete failed'); }
  }
}

export async function pruneUnusedMedia(website, Media, PublishedWebsite) {
  const [items, snapshots] = await Promise.all([
    Media.find({ websiteId: website._id }),
    PublishedWebsite.find({ websiteId: website._id, isPublished: true }).lean(),
  ]);
  const haystack = JSON.stringify(website.document) + JSON.stringify(snapshots.map((s) => s.document));
  const unused = items.filter((m) => !haystack.includes(m.url));
  if (!unused.length) return 0;
  await deleteCloudinaryAssets(unused);
  await Media.deleteMany({ _id: { $in: unused.map((m) => m._id) } });
  return unused.length;
}
export async function deleteWebsiteCascade(website) {
  // 1. Load media first (needed for Cloudinary cleanup)
  const media = await Media.find({ websiteId: website._id });

  // 2. Delete the website (ownership already checked by findOwned)
  const result = await Website.deleteOne({
    _id: website._id,
    userId: website.userId,
  });
  if (result.deletedCount !== 1) {
    throw AppError.notFound('Website not found.');
  }

  // 3. Best-effort cleanup of related records
  await Promise.allSettled([
    PublishedWebsite.deleteMany({ websiteId: website._id }),
    WebsiteAnalytics.deleteMany({ websiteId: website._id }),
    Media.deleteMany({ websiteId: website._id }),
  ]);

  // 4. Delete Cloudinary assets (supports image + video)
  await deleteCloudinaryAssets(media);
}