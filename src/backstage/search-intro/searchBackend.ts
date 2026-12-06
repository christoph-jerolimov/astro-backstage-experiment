import type { SearchResult } from '@backstage/plugin-search-common';
import { portalSearchIndex } from '../portal/portalCatalog';
import { faq } from '../search/inMemorySearchApi';
import { pages } from '../techdocs/docs';

/** A part of the search backend that brings the documents of one source into the index. */
export interface Collator {
  /** The type of the documents. The search page has a filter and a look for every type. */
  type: string;
  label: string;
  /** Where the documents come from. */
  source: string;
  documents: SearchResult[];
}

/** The documentation of the shop API: one document for a page. */
const docs: SearchResult[] = pages.map((page) => ({
  type: 'techdocs',
  document: {
    title: page.title,
    text: page.sections
      .flatMap((section) => [section.heading, ...section.paragraphs])
      .filter(Boolean)
      .join(' '),
    location: ['/docs/default/component/shop-api', page.path].filter(Boolean).join('/'),
    // The entity that the documentation belongs to.
    kind: 'Component',
    namespace: 'default',
    name: 'shop-api',
    lifecycle: 'production',
    owner: 'team-backend',
    path: page.path,
  },
}));

/** The collators of the search backend of this post. A real backend runs them on a schedule. */
export const collators: Collator[] = [
  {
    type: 'software-catalog',
    label: 'Catalog',
    source: 'The entities of the catalog',
    documents: portalSearchIndex,
  },
  {
    type: 'techdocs',
    label: 'TechDocs',
    source: 'The pages of the documentation',
    documents: docs,
  },
  {
    type: 'faq',
    label: 'FAQ',
    source: 'The questions of a plugin of the company',
    documents: faq.map((document) => ({ type: 'faq', document })),
  },
];

/** The index: the documents of all collators that are turned on. */
export function buildIndex(types: string[]): SearchResult[] {
  return collators
    .filter((collator) => types.includes(collator.type))
    .flatMap((collator) => collator.documents);
}
