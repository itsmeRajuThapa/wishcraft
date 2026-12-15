# WishCraft API v1

Base: `/api/v1`. Private routes need `Authorization: Bearer <Firebase ID token>`. Success: `{ "data": ... }`.
Error: `{ "error": { "code", "message", "details?" } }`. Cross-user access returns 404, not 403.

| Method | Path | Notes |
|---|---|---|
| POST | /auth/google, /auth/refresh | Verify token, create user on first sign-in, return profile |
| GET / PATCH / DELETE | /users/me | Profile (+ `publishedCount`, `publishedLimit`); DELETE removes all user data and the Firebase user |
| GET | /templates?category=&q=&featured= | Active templates incl. `defaultDocument` |
| GET | /templates/:id | `:id` is the template id, e.g. `birthday_001` |
| POST | /websites | `{ templateId, title? }` -> new draft from template (403 `PREMIUM_REQUIRED` on Free) |
| GET | /websites?status=&q= | Summaries |
| GET / PATCH / DELETE | /websites/:id | PATCH `{ title?, document? }` (validated); DELETE cascades snapshots, media, analytics |
| POST | /websites/:id/publish | `{ slug }` -> immutable snapshot; 409 `SLUG_TAKEN`; 403 `PLAN_LIMIT`; 400 `PUBLISH_CHECK_FAILED` |
| POST | /websites/:id/unpublish | Keeps slug, snapshot goes offline |
| GET | /websites/:id/analytics | `{ views, uniqueVisitors, viewsLast30Days }` |
| POST | /media/signature | `{ websiteId }` -> signed Cloudinary upload params |
| POST | /media | `{ websiteId, publicId }` register + verify an uploaded image (JPG/PNG/WebP, <= 8 MB) |
| DELETE | /media/:id | Deletes if not used by the draft |
| GET | /music | Approved tracks (empty until you add licensed tracks to `modules/music/music.json`) |
| GET | /public/:slug | **No auth.** Live snapshot only: `{ slug, title, showBranding, publishedAt, document }` |

Additions beyond the original endpoint list: `PATCH/DELETE /users/me`, `POST /media`, `DELETE /media/:id`, `GET /music`.

## Document (schemaVersion 1)
`{ schemaVersion, templateId, type, version, sections:[{id,type,visible,data}], theme:{primaryColor,backgroundColor,textColor,fontFamily,buttonStyle,backgroundImage}, music:{enabled,trackId,title,url,volume}, meta:{recipientName,senderName,eventDate,eventLocation} }`
Section types: HERO, MESSAGE, GALLERY, COUNTDOWN, MUSIC, FOOTER. Unknown types are accepted in drafts, ignored by renderers and removed from published snapshots.
