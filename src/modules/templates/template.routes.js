import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { AppError } from '../../utils/AppError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { escapeRegex } from '../websites/website.service.js';
import { Template } from './template.model.js';

const toDto = (t) => ({
  id: t.templateId, name: t.name, category: t.category, description: t.description, thumbnail: t.thumbnail,
  features: t.features, isPremium: t.isPremium, featured: t.featured, version: t.version, defaultDocument: t.defaultDocument,
});

const router = Router();
router.use(requireAuth);

router.get('/', validate({ query: z.object({
  category: z.string().max(30).optional(), q: z.string().trim().max(60).optional(),
  featured: z.enum(['true', 'false']).optional(),
}) }), asyncHandler(async (req, res) => {
  const { category, q, featured } = req.validatedQuery;
  const filter = { isActive: true, ...(category && { category }), ...(featured === 'true' && { featured: true }),
    ...(q && { name: new RegExp(escapeRegex(q), 'i') }) };
  const items = await Template.find(filter).sort({ order: 1 });
  res.json({ data: items.map(toDto) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const t = await Template.findOne({ templateId: req.params.id, isActive: true });
  if (!t) throw AppError.notFound('Template not found.');
  res.json({ data: toDto(t) });
}));

export default router;
