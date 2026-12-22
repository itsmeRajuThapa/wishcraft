import { z } from 'zod';

export const SCHEMA_VERSION = 1;
export const SECTION_TYPES = [
  'HERO',
  'MESSAGE',
  'GALLERY',
  'VIDEO',
  'COUNTDOWN',
  'MUSIC',
  'FOOTER',
];
export const WEBSITE_TYPES = [
  'BIRTHDAY',
  'WEDDING',
  'ANNIVERSARY',
  'VALENTINE',
  'GRADUATION',
  'BABY_SHOWER',
  'GENERAL',
];
export const FONTS = [
  'Playfair Display',
  'Plus Jakarta Sans',
  'Inter',
  'Dancing Script',
  'Lora',
];

const clean = (s) =>
  s
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
const text = (max) => z.string().max(max).transform(clean);
const optText = (max) => text(max).default('');

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #RRGGBB color.');

const cloudinaryUrl = z
  .string()
  .max(2048)
  .url()
  .refine((u) => {
    try {
      const x = new URL(u);
      return x.protocol === 'https:' && x.hostname === 'res.cloudinary.com';
    } catch {
      return false;
    }
  }, 'Media must be uploaded through WishCraft.');

const imageOrEmpty = z.union([z.literal(''), cloudinaryUrl]).default('');
const httpsUrl = z
  .string()
  .max(2048)
  .url()
  .refine((u) => u.startsWith('https://'), 'Use an https link.');

// Gallery / video items
const mediaItemSchema = z.object({
  type: z.enum(['image', 'video']),
  url: cloudinaryUrl,
  caption: optText(200).optional(),
  thumbnail: imageOrEmpty.optional(),
});

const videoItemSchema = z.object({
  url: cloudinaryUrl,
  title: optText(120).optional(),
  thumbnail: imageOrEmpty.optional(),
});

export const dataSchemas = {
  HERO: z.object({
    title: text(120),
    subtitle: optText(200),
    image: imageOrEmpty,
    video: imageOrEmpty, // Cloudinary video URL (same host check)
  }),

  MESSAGE: z.object({
    title: text(120),
    description: text(2000),
    sender: optText(80),
  }),

  // Support BOTH old `images` and new `media`
  GALLERY: z
    .object({
      title: optText(120),
      media: z.array(mediaItemSchema).max(12).default([]),
      images: z.array(cloudinaryUrl).max(12).default([]), // legacy
    })
    .transform((d) => {
      // If client only sent old images, migrate into media
      if ((!d.media || d.media.length === 0) && d.images?.length) {
        return {
          title: d.title,
          media: d.images.map((url) => ({ type: 'image', url })),
          images: d.images,
        };
      }
      return d;
    }),

  VIDEO: z.object({
    title: optText(120),
    videos: z.array(videoItemSchema).max(8).default([]),
  }),

  COUNTDOWN: z.object({
    title: optText(120),
    date: z.union([z.literal(''), z.string().datetime()]).default(''),
    location: optText(200),
  }),

  MUSIC: z.object({
    title: optText(80),
  }),

  FOOTER: z.object({
    text: optText(200),
  }),
};

export const sectionSchema = z
  .object({
    id: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/),
    type: z.string().min(1).max(40),
    visible: z.boolean(),
    data: z.record(z.unknown()),
  })
  .superRefine((s, ctx) => {
    const schema = dataSchemas[s.type];
    if (schema) {
      const r = schema.safeParse(s.data);
      if (!r.success) {
        r.error.issues.forEach((i) =>
          ctx.addIssue({ ...i, path: ['data', ...i.path] }),
        );
      }
    } else if (JSON.stringify(s.data).length > 10_000) {
      ctx.addIssue({
        code: 'custom',
        message: 'Section data is too large.',
        path: ['data'],
      });
    }
  })
  .transform((s) =>
    dataSchemas[s.type]
      ? { ...s, data: dataSchemas[s.type].parse(s.data) }
      : s,
  );

export const documentSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  templateId: z.string().min(1).max(64),
  type: z.enum(WEBSITE_TYPES),
  version: z.number().int().min(1),
  sections: z.array(sectionSchema).max(30),
  theme: z.object({
    primaryColor: hex,
    backgroundColor: hex,
    textColor: hex.default('#252238'),
    fontFamily: z.enum(FONTS),
    buttonStyle: z.enum(['rounded', 'pill', 'square']).default('rounded'),
    backgroundImage: imageOrEmpty,
  }),
  music: z
    .object({
      enabled: z.boolean().default(false),
      trackId: z.string().max(64).default(''),
      title: optText(120),
      url: z.union([z.literal(''), httpsUrl]).default(''),
      volume: z.number().min(0).max(1).default(0.5),
    })
    .default({}),
  meta: z
    .object({
      recipientName: optText(80),
      senderName: optText(80),
      eventDate: z.union([z.literal(''), z.string().datetime()]).default(''),
      eventLocation: optText(200),
    })
    .default({}),
});

/**
 * Extra rules enforced only when publishing.
 */
export function prepareForPublish(doc) {
  const issues = [];
  const sections = doc.sections.filter((s) => SECTION_TYPES.includes(s.type));
  const hero = sections.find((s) => s.type === 'HERO' && s.visible);
  if (!hero) issues.push('Add a visible Hero section.');
  else if (!hero.data.title) issues.push('Give your website a main heading.');
  for (const s of sections.filter((x) => x.type === 'COUNTDOWN' && x.visible)) {
    if (!s.data.date) issues.push('Set an event date or hide the countdown section.');
  }
  if (doc.music.enabled && !doc.music.url) {
    issues.push('Choose a music track or turn background music off.');
  }
  return { issues, document: { ...doc, sections } };
}