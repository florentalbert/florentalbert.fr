import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per note; the file name is the stable id used in the RSS feed.
// A note without date, title or url is not published (see getNotes).
const veille = defineCollection({
  // VEILLE_DIR: fixed test notes for the visual tests (tests/fixtures/veille)
  loader: glob({ pattern: '*.md', base: process.env.VEILLE_DIR ?? 'src/content/veille' }),
  schema: z.object({
    date: z.coerce.date().optional(),
    // HTML allowed (lang spans, &nbsp;)
    title: z.string().optional(),
    summary: z.string().default(''),
    // Article the note is about (opens in a new tab)
    url: z.url({ protocol: /^https?$/ }).optional(),
  }),
});

export const collections = { veille };
