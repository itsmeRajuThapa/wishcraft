export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const RESERVED_SLUGS = new Set([
  'api', 'admin', 'assets', 'static', 'app', 'www', 'login', 'register', 'privacy', 'terms',
  'help', 'support', 'health', 'public', 'wishcraft', 'index', 'favicon', 'robots', 'sitemap',
]);

export const normalizeSlug = (s) => String(s ?? '').trim().toLowerCase();

/** Returns an error message, or null when the slug is acceptable. */
export function validateSlug(slug) {
  if (slug.length < 3 || slug.length > 40) return 'The link must be 3 to 40 characters long.';
  if (!SLUG_RE.test(slug)) return 'Use only lowercase letters, numbers and single hyphens (not at the start or end).';
  if (RESERVED_SLUGS.has(slug)) return 'This link is reserved. Please choose another.';
  return null;
}
