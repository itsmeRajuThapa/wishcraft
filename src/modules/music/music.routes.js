import { Router } from 'express';
import { readFileSync } from 'node:fs';
import { requireAuth } from '../../middleware/auth.middleware.js';

const library = JSON.parse(readFileSync(new URL('./music.json', import.meta.url), 'utf8'));
const router = Router();
router.get('/', requireAuth, (_req, res) => res.json({ data: library.tracks }));
export default router;
