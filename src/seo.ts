// Structured data (schema.org JSON-LD) shared by the pages
import { GITHUB_URL, LINKEDIN_URL } from '@consts';

const SITE = 'https://florentalbert.fr';

export const PERSON_ID = `${SITE}/#person`;
export const WEBSITE_ID = `${SITE}/#website`;

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE}/`,
  name: 'Florent Albert',
  inLanguage: 'fr-FR',
  publisher: { '@id': PERSON_ID },
};

export const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Florent Albert',
  givenName: 'Florent',
  familyName: 'Albert',
  url: `${SITE}/`,
  image: `${SITE}/florent-albert.png`,
  jobTitle: 'Développeur fullstack, Agentic AI Engineer',
  description:
    'Développeur fullstack depuis 2015 et Agentic AI Engineer : workflows multi-agents avec Claude Code (spec-driven development), modernisation de legacy, leadership technique.',
  address: { '@type': 'PostalAddress', addressLocality: 'Nantes', addressCountry: 'FR' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Université de Poitiers' },
  knowsAbout: [
    'Java',
    'Spring',
    'TypeScript',
    'Astro',
    'TDD',
    'DDD',
    'Spec-driven development',
    'Claude Code',
    'Modernisation de legacy',
  ],
  knowsLanguage: 'fr',
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
