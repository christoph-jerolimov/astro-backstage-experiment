import type { DocsPage } from './docs';

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** MkDocs writes the stylesheet of its theme next to the pages, with a hash in its name. */
export const STYLESHEET = 'assets/stylesheets/main.5d1c9e2a.min.css';

/**
 * Renders a page the way MkDocs with the Material theme does: TechDocs builds its
 * documentation with these, and its reader looks for their elements and class names.
 *
 * MkDocs also links the pages relative to each other. The reader resolves such links with the
 * address of the window, and that is the address of the post, not the address in the embedded
 * app. So the links to other pages have the whole path of the page in the reader.
 */
export function renderDocsPage(page: DocsPage, pages: DocsPage[], readerPath: string): string {
  const article = page.sections
    .map(({ heading, paragraphs }) =>
      [
        heading ? `<h2 id="${slug(heading)}">${escape(heading)}</h2>` : '',
        ...paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`),
      ].join(''),
    )
    .join('');
  return renderDocsHtml({
    page,
    pages,
    readerPath,
    article: `<h1 id="${slug(page.title)}">${escape(page.title)}</h1>${article}`,
  });
}

/** A page of built documentation: where it is, and what the navigation calls it. */
export interface NavigationItem {
  /** The path of the page in the documentation, empty for the first page. */
  path: string;
  title: string;
}

/**
 * Puts the text of a page into the HTML that MkDocs writes around it: the navigation with
 * all pages, and the stylesheet of the theme.
 */
export function renderDocsHtml({
  page,
  pages,
  readerPath,
  article,
}: {
  page: NavigationItem;
  pages: NavigationItem[];
  readerPath: string;
  /** The text of the page, as HTML. */
  article: string;
}): string {
  // The files next to a page are linked relative to the page, as MkDocs does it.
  const up = page.path ? '../' : '';
  const navigation = pages
    .map((other) => {
      const active = other.path === page.path;
      // MkDocs marks the item of the current page as well. The reader scrolls to a marked
      // item, and in a post that scrolls the post.
      return `<li class="md-nav__item">
        <a class="md-nav__link${active ? ' md-nav__link--active' : ''}" href="${readerPath}/${
          other.path ? `${other.path}/` : ''
        }">${escape(other.title)}</a>
      </li>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <title>${escape(page.title)}</title>
    <link rel="stylesheet" href="${up}${STYLESHEET}" />
  </head>
  <body dir="ltr">
    <div class="md-container" data-md-component="container">
      <main class="md-main" data-md-component="main">
        <div class="md-main__inner md-grid">
          <div class="md-sidebar md-sidebar--primary" data-md-component="sidebar" data-md-type="navigation">
            <div class="md-sidebar__scrollwrap"><div class="md-sidebar__inner">
              <nav class="md-nav md-nav--primary" aria-label="Navigation" data-md-level="0">
                <ul class="md-nav__list">${navigation}</ul>
              </nav>
            </div></div>
          </div>
          <div class="md-content" data-md-component="content">
            <article class="md-content__inner md-typeset">
              ${article}
            </article>
          </div>
        </div>
      </main>
    </div>
  </body>
</html>`;
}
