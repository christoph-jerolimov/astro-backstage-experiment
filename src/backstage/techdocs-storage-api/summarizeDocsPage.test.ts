import { describe, expect, it } from 'vitest';
import { pages } from '../techdocs/docs';
import { renderDocsPage, STYLESHEET } from '../techdocs/renderDocsPage';
import { summarizeDocsPage } from './summarizeDocsPage';

describe('summarizeDocsPage', () => {
  it('reads the title, the headings and the stylesheets of a built page', () => {
    const html = renderDocsPage(pages[0], pages, '/docs/default/component/shop-api');

    expect(summarizeDocsPage(html)).toEqual({
      title: 'Shop API',
      headings: ['Shop API', 'Getting started', 'Getting help'],
      stylesheets: [STYLESHEET],
      size: html.length,
    });
  });

  it('keeps the links of a page in a folder relative to that page', () => {
    const html = renderDocsPage(pages[1], pages, '/docs/default/component/shop-api');

    const summary = summarizeDocsPage(html);

    expect(summary.headings).toEqual(['Deployments', 'Rollbacks']);
    expect(summary.stylesheets).toEqual([`../${STYLESHEET}`]);
  });
});
