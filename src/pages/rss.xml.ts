import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNotes, noteUrl, plainTitle } from '@utils/veille';

export async function GET(context: APIContext) {
  const notes = await getNotes();

  return rss({
    title: 'Veille · Florent Albert',
    description: "Ce que je lis et retiens sur le développement, l'IA et le numérique. Une note courte par article.",
    site: new URL('/veille', context.site).href,
    trailingSlash: false,
    customData: '<language>fr-FR</language>',
    items: notes.map(({ id, data }, index) => ({
      title: plainTitle(data.title),
      description: data.summary,
      pubDate: data.date,
      link: noteUrl(id, index),
      // Stable id: the link changes when new notes push this one to another page
      customData: `<guid isPermaLink="false">${id}</guid>`,
    })),
  });
}
