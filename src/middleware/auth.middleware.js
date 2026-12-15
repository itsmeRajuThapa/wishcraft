import { firebaseAuth } from '../config/firebase.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User } from '../modules/users/user.model.js';

let verifier = (token) => firebaseAuth().verifyIdToken(token);
/** Test hook. */
export const setTokenVerifier = (fn) => { verifier = fn; };

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw AppError.unauthorized();

  let decoded;
  try { decoded = await verifier(token); } catch { throw AppError.unauthorized('Your session is invalid or expired.'); }

  const provider = decoded.firebase?.sign_in_provider === 'google.com' ? 'GOOGLE' : 'EMAIL';
  // Identity comes only from the verified token, never from the request body.
  req.user = await User.findOneAndUpdate(
    { firebaseUid: decoded.uid },
    {
      $setOnInsert: {
        firebaseUid: decoded.uid,
        authProvider: provider,
        plan: 'FREE',
        name: decoded.name ?? decoded.email?.split('@')[0] ?? 'WishCraft user',
        email: decoded.email ?? '',
        photoUrl: decoded.picture ?? '',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  next();
});
