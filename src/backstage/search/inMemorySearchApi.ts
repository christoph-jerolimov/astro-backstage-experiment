import type { SearchQuery, SearchResult, SearchResultSet } from '@backstage/plugin-search-common';
import type { SearchApi } from '@backstage/plugin-search-react';
import { entities } from '../catalog/entities';

/** A question of the FAQ, as the search index has it. */
export interface FaqDocument {
  title: string;
  text: string;
  location: string;
  owner: string;
}

export const faq: FaqDocument[] = [
  {
    title: 'How do I deploy the shop?',
    text: 'Merge to main. The pipeline deploys the shop frontend and the shop API to production.',
    location: '/faq',
    owner: 'team-web',
  },
  {
    title: 'Who do I ask about invoices?',
    text: 'Team Backend owns the invoice worker, ask in their chat channel.',
    location: '/faq',
    owner: 'team-backend',
  },
];

/** What the search backend would have in its index: the catalog and the FAQ. */
export const searchIndex: SearchResult[] = [
  ...entities
    .filter((entity) => entity.kind === 'Component')
    .map((entity) => ({
      type: 'software-catalog',
      document: {
        title: entity.metadata.title ?? entity.metadata.name,
        text: entity.metadata.description ?? '',
        location: `/catalog/default/component/${entity.metadata.name}`,
        kind: entity.kind,
        lifecycle: String(entity.spec?.lifecycle),
        owner: String(entity.spec?.owner).replace('group:default/', ''),
      },
    })),
  ...faq.map((document) => ({ type: 'faq', document })),
];

function matchesFilter(value: unknown, filter: unknown): boolean {
  if (Array.isArray(filter)) {
    return filter.length === 0 || filter.includes(value);
  }
  return filter === undefined || filter === null || filter === '' || filter === value;
}

/**
 * A search API that answers queries from a list of documents in the browser. The API of the
 * search plugin sends them to the search backend.
 */
export function createInMemorySearchApi(index: SearchResult[] = searchIndex): SearchApi {
  return {
    async query({ term, types = [], filters = {} }: SearchQuery): Promise<SearchResultSet> {
      const words = term.toLowerCase().split(/\s+/).filter(Boolean);
      const results = index.filter(({ type, document }) => {
        const text = `${document.title} ${document.text}`.toLowerCase();
        return (
          (types.length === 0 || types.includes(type)) &&
          Object.entries(filters).every(([name, filter]) =>
            matchesFilter((document as unknown as Record<string, unknown>)[name], filter),
          ) &&
          words.every((word) => text.includes(word))
        );
      });
      return {
        results: results.map((result, index) => ({ ...result, rank: index + 1 })),
        numberOfResults: results.length,
      };
    },
  };
}
