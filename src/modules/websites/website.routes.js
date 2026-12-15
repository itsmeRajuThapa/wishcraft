import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validate, idParams } from '../../middleware/validate.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { documentSchema } from '../../utils/documentSchema.js';
import { Website } from './website.model.js';
import { createFromTemplate, deleteWebsiteCascade, escapeRegex, findOwned, toFull, toSummary } from './website.service.js';

const router = Router();
router.use(requireAuth);

const title = z.string().trim().min(1).max(120).transform((s) => s.replace(/[<>]/g, ''));

router.post('/', validate({ body: z.object({ templateId: z.string().min(1).max(64), title: title.optional() }) }),
  asyncHandler(async (req, res) => {
    const w = await createFromTemplate(req.user, req.body);
    res.status(201).json({ data: toFull(w) });
  }));

router.get('/', validate({ query: z.object({
  status: z.enum(['DRAFT', 'PUBLISHED', 'UNPUBLISHED']).optional(),
  q: z.string().trim().max(60).optional(),
}) }), asyncHandler(async (req, res) => {
  const { status, q } = req.validatedQuery;
  const filter = { userId: req.user._id, ...(status && { status }), ...(q && { title: new RegExp(escapeRegex(q), 'i') }) };
  const items = await Website.find(filter).sort({ updatedAt: -1 }).limit(200);
  res.json({ data: items.map(toSummary) });
}));

router.get('/:id', validate({ params: idParams }), asyncHandler(async (req, res) => {
  res.json({ data: toFull(await findOwned(req.params.id, req.user._id)) });
}));

router.patch('/:id', validate({ params: idParams, body: z.object({ title: title.optional(), document: documentSchema.optional() })
  .refine((b) => b.title !== undefined || b.document !== undefined, 'Nothing to update.') }),
asyncHandler(async (req, res) => {
  const w = await findOwned(req.params.id, req.user._id);
  if (req.body.title !== undefined) w.title = req.body.title;
  if (req.body.document !== undefined) {
    w.document = req.body.document;
    w.type = req.body.document.type;
    w.markModified('document');
  }
  await w.save(); // draft only: the published snapshot is untouched
  res.json({ data: toFull(w) });
}));

router.delete('/:id', validate({ params: idParams }), asyncHandler(async (req, res) => {
  await deleteWebsiteCascade(await findOwned(req.params.id, req.user._id));
  res.status(204).end();
}));

export default router;
