import { z } from 'zod';

// ─── Shared primitives ───────────────────────────────────────────────────────

const mediaItemSchema = z.object({
  type: z.enum(['image', 'video']),
  url: z.string().url().or(z.literal('')),
  caption: z.string().optional().default(''),
  thumbnail: z.string().url().or(z.literal('')).optional(), // useful for videos
});

const videoItemSchema = z.object({
  url: z.string().url().or(z.literal('')),
  title: z.string().optional().default(''),
  thumbnail: z.string().url().or(z.literal('')).optional(),
});

// ─── Section schemas ─────────────────────────────────────────────────────────

const heroSectionSchema = z.object({
  id: z.string(),
  type: z.literal('HERO'),
  visible: z.boolean().default(true),
  data: z.object({
    title: z.string(),
    subtitle: z.string().optional().default(''),
    image: z.string().url().or(z.literal('')).optional().default(''),
    video: z.string().url().or(z.literal('')).optional().default(''), // new
  }),
});

const messageSectionSchema = z.object({
  id: z.string(),
  type: z.literal('MESSAGE'),
  visible: z.boolean().default(true),
  data: z.object({
    title: z.string(),
    description: z.string(),
    sender: z.string().optional().default(''),
  }),
});

const gallerySectionSchema = z.object({
  id: z.string(),
  type: z.literal('GALLERY'),
  visible: z.boolean().default(true),
  data: z.object({
    title: z.string(),
    // Changed from `images: string[]` → mixed media
    media: z.array(mediaItemSchema).default([]),
  }),
});

const countdownSectionSchema = z.object({
  id: z.string(),
  type: z.literal('COUNTDOWN'),
  visible: z.boolean().default(true),
  data: z.object({
    title: z.string(),
    date: z.string().optional().default(''),
    location: z.string().optional().default(''),
  }),
});

const videoSectionSchema = z.object({
  id: z.string(),
  type: z.literal('VIDEO'),
  visible: z.boolean().default(false),
  data: z.object({
    title: z.string().default('Watch our video'),
    videos: z.array(videoItemSchema).default([]),
  }),
});

const musicSectionSchema = z.object({
  id: z.string(),
  type: z.literal('MUSIC'),
  visible: z.boolean().default(false),
  data: z.object({
    title: z.string().default('Play our song'),
  }),
});

const footerSectionSchema = z.object({
  id: z.string(),
  type: z.literal('FOOTER'),
  visible: z.boolean().default(true),
  data: z.object({
    text: z.string(),
  }),
});

// ─── Union of all sections ───────────────────────────────────────────────────

const sectionSchema = z.discriminatedUnion('type', [
  heroSectionSchema,
  messageSectionSchema,
  gallerySectionSchema,
  countdownSectionSchema,
  videoSectionSchema,
  musicSectionSchema,
  footerSectionSchema,
]);

// ─── Theme & Music ───────────────────────────────────────────────────────────

const themeSchema = z.object({
  primaryColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  textColor: z.string().optional().default('#252238'),
  fontFamily: z.string().optional(),
  buttonStyle: z.enum(['rounded', 'square', 'pill']).optional().default('rounded'),
  backgroundImage: z.string().url().or(z.literal('')).optional().default(''),
});

const musicSchema = z.object({
  enabled: z.boolean().default(false),
  trackId: z.string().optional().default(''),
  title: z.string().optional().default(''),
  url: z.string().url().or(z.literal('')).optional().default(''),
  volume: z.number().min(0).max(1).default(0.5),
});

// ─── Main document schema ────────────────────────────────────────────────────

export const documentSchema = z.object({
  schemaVersion: z.literal(1),
  templateId: z.string(),
  type: z.enum([
    'BIRTHDAY',
    'WEDDING',
    'ANNIVERSARY',
    'VALENTINE',
    'GRADUATION',
    'BABY_SHOWER',
    'GENERAL',
  ]),
  version: z.number().int().positive().default(1),
  sections: z.array(sectionSchema).min(1),
  theme: themeSchema,
  music: musicSchema.optional(),
  meta: z
    .object({
      recipientName: z.string().optional().default(''),
      senderName: z.string().optional().default(''),
      eventDate: z.string().optional().default(''),
      eventLocation: z.string().optional().default(''),
    })
    .optional()
    .default({}),
});

// Optional: helper type for TypeScript users
//export type Document = z.infer<typeof documentSchema>;