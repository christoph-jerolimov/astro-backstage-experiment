/** What the page shows about the HTML of a page of the documentation. */
export interface DocsPageSummary {
  title: string;
  headings: string[];
  /** The stylesheets of the page, as the page links them. */
  stylesheets: string[];
  /** The number of characters of the HTML. */
  size: number;
}

/**
 * `getEntityDocs` returns a whole HTML document as a string, the one that MkDocs built. The
 * reader of TechDocs parses it the same way before it changes and shows it.
 */
export function summarizeDocsPage(html: string): DocsPageSummary {
  const dom = new DOMParser().parseFromString(html, 'text/html');
  const texts = (selector: string) =>
    [...dom.querySelectorAll(selector)].map((element) => element.textContent?.trim() ?? '');
  return {
    title: dom.title,
    headings: texts('article h1, article h2'),
    stylesheets: [...dom.querySelectorAll('link[rel="stylesheet"]')].map(
      (link) => link.getAttribute('href') ?? '',
    ),
    size: html.length,
  };
}
