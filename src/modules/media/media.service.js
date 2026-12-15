import cloudinary from '../../config/cloudinary.js';
import { logger } from '../../utils/logger.js';

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
export const userFolder = (userId) => `wishcraft/${userId}`;

export async function deleteCloudinaryAssets(publicIds) {
  if (!publicIds.length) return;
  try { await cloudinary.api.delete_resources(publicIds); }
  catch (err) { logger.warn({ err }, 'cloudinary delete failed'); } // best effort
}

/** Deletes images of a website that are in neither its draft nor any live snapshot. Best effort. */
export async function pruneUnusedMedia(website, Media, PublishedWebsite) {
  const [items, snapshots] = await Promise.all([
    Media.find({ websiteId: website._id }),
    PublishedWebsite.find({ websiteId: website._id, isPublished: true }).lean(),
  ]);
  const haystack = JSON.stringify(website.document) + JSON.stringify(snapshots.map((s) => s.document));
  const unused = items.filter((m) => !haystack.includes(m.url));
  if (!unused.length) return 0;
  await deleteCloudinaryAssets(unused.map((m) => m.publicId));
  await Media.deleteMany({ _id: { $in: unused.map((m) => m._id) } });
  return unused.length;
}
