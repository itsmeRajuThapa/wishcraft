import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { toUserDto } from '../users/user.routes.js';

const router = Router();

// Both endpoints verify the Firebase ID token (see requireAuth), create the user record on first
// sign-in, and return the profile. Firebase refresh tokens are handled by the Firebase SDK on the
// client; /auth/refresh exists so the app can re-sync the profile after refreshing its ID token.
const sync = [requireAuth, asyncHandler(async (req, res) => res.json({ data: await toUserDto(req.user) }))];
router.post('/google', ...sync);
router.post('/refresh', ...sync);

export default router;
