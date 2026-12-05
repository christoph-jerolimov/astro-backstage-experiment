import { describe, expect, it } from 'vitest';
import type { DocsPage } from './docs';
import { renderDocsPage, STYLESHEET } from './renderDocsPage';

const pages: DocsPage[] = [
  { path: '', title: 'Start', sections: [{ paragraphs: ['Hello.'] }] },
  {
    path: 'how-to',
    title: 'How to <deploy>',
    sections: [{ heading: 'First & second step', paragraphs: ['Use "main".', 'Then wait.'] }],
  },
];

const render = (page: DocsPage) =>
  new DOMParser().parseFromString(
    renderDocsPage(page, pages, '/docs/default/component/shop'),
    'text/html',
  );

describe('renderDocsPage', () => {
  it('renders the title, the headings and the paragraphs into the content of the page', () => {
    const article = render(pages[1]).querySelector('[data-md-component="content"] article')!;

    expect(article.querySelector('h1')?.textContent).toBe('How to <deploy>');
    expect(article.querySelector('h2')?.textContent).toBe('First & second step');
    expect(article.querySelector('h2')?.id).toBe('first-second-step');
    expect([...article.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
      'Use "main".',
      'Then wait.',
    ]);
  });

  it('links all pages with their path in the reader and marks the current page', () => {
    const links = [...render(pages[1]).querySelectorAll('.md-sidebar--primary a')];

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/docs/default/component/shop/',
      '/docs/default/component/shop/how-to/',
    ]);
    expect(links.map((link) => link.classList.contains('md-nav__link--active'))).toEqual([
      false,
      true,
    ]);
  });

  it('links the stylesheet relative to the page', () => {
    const href = (page: DocsPage) =>
      render(page).querySelector('link[rel="stylesheet"]')?.getAttribute('href');

    expect(href(pages[0])).toBe(STYLESHEET);
    expect(href(pages[1])).toBe(`../${STYLESHEET}`);
  });

  it('has a stylesheet with a name that the reader of TechDocs accepts', () => {
    expect(STYLESHEET).toMatch(/main\.[A-Fa-f0-9]{8}\.min\.css$/);
  });
});
