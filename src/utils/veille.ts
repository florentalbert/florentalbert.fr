import { getCollection } from 'astro:content';
import { NOTES_PER_PAGE } from '@consts';

export interface Note {
  id: string;
  data: { date: Date; title: string; summary: string; url: string };
}

// Published notes (with date, title and url), newest first, then by id
export async function getNotes(): Promise<Note[]> {
  const entries = await getCollection('veille');
  return entries
    .flatMap(({ id, data: { date, title, summary, url } }) =>
      date && title?.trim() && url ? [{ id, data: { date, title, summary, url } }] : [],
    )
    .toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

// /veille page listing the note at this index of getNotes(), with its anchor
export function noteUrl(id: string, index: number): string {
  const page = Math.floor(index / NOTES_PER_PAGE) + 1;
  return `/veille${page > 1 ? `/${page}` : ''}#${id}`;
}

// Title as plain text, for the feed (which escapes it again): tags removed, entities decoded
export function plainTitle(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
}
