import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { documentSchema } from '../../utils/documentSchema.js';
import { Template } from '../templates/template.model.js';
import { Website } from './website.model.js';
import { PublishedWebsite } from '../publishing/published.model.js';
import { Media } from '../media/media.model.js';
import { WebsiteAnalytics } from '../analytics/analytics.model.js';
import { deleteCloudinaryAssets } from '../media/media.service.js';

export const FREE_PUBLISH_LIMIT = 1;

export function toSummary(w) {
  const hero = w.document?.sections?.find((s) => s.type === 'HERO');
  return {
    id: String(w._id),
    title: w.title,
    templateId: w.templateId,
    type: w.type,
    status: w.status,
    slug: w.slug ?? null,
    publicUrl: w.slug && w.status === 'PUBLISHED' ? `${env.publicBaseUrl}/${w.slug}` : null,
    thumbnail: hero?.data?.image || null,
    hasUnpublishedChanges: w.status === 'PUBLISHED' && !!w.publishedAt && w.updatedAt > w.publishedAt,
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
  };
}
export const toFull = (w) => ({ ...toSummary(w), document: w.document });

export async function findOwned(id, userId) {
  const w = await Website.findOne({ _id: id, userId });
  if (!w) throw AppError.notFound('Website not found.'); // 404 (not 403) so ids of others are not revealed
  return w;
}

function fillDefaults(doc, templateId) {
  const d = structuredClone(doc);
  d.templateId = templateId;
  const inThirtyDays = new Date(Date.now() + 30 * 864e5);
  inThirtyDays.setUTCHours(0, 0, 0, 0);
  for (const s of d.sections) if (s.type === 'COUNTDOWN' && !s.data.date) s.data.date = inThirtyDays.toISOString();
  return d;
}

export async function createFromTemplate(user, { templateId, title }) {
  const template = await Template.findOne({ templateId, isActive: true });
  if (!template) throw AppError.notFound('Template not found.');
  if (template.isPremium && user.plan === 'FREE') {
    throw AppError.forbidden('This template is part of the Premium plan.', 'PREMIUM_REQUIRED');
  }
  const document = documentSchema.parse(fillDefaults(template.defaultDocument, template.templateId));
  return Website.create({
    userId: user._id, templateId: template.templateId, type: document.type,
    title: title ?? template.name, document,
  });
}

export async function deleteWebsiteCascade(website) {
  const media = await Media.find({ websiteId: website._id });
  await Promise.all([
    PublishedWebsite.deleteMany({ websiteId: website._id }),
    WebsiteAnalytics.deleteMany({ websiteId: website._id }),
    Media.deleteMany({ websiteId: website._id }),
    Website.deleteOne({ _id: website._id }),
  ]);
  await deleteCloudinaryAssets(media.map((m) => m.publicId));
}

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const isObjectId = (v) => mongoose.isValidObjectId(v);
