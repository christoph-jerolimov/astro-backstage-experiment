import { describe, expect, it } from 'vitest';
import { buildDocs, slug } from './buildDocs';

const mkdocs = `site_name: Shop API
site_description: How to run it.
nav:
  - Home: index.md
  - Deployments: deploy.md
`;
const docs = {
  'index.md': '# Shop API\n\nSee [the deployments](deploy.md#rollbacks) and `make dev`.\n',
  'deploy.md': '# Deploy\n\n## Rollbacks & more\n\n| A | B |\n| - | - |\n| 1 | 2 |\n',
};
const reader = '/docs/default/component/shop-api';

describe('buildDocs', () => {
  it('makes a page of every file, with the titles of the navigation', () => {
    const site = buildDocs({ mkdocs, docs });

    expect(site.name).toBe('Shop API');
    expect(site.description).toBe('How to run it.');
    expect(site.pages.map(({ path, title, file }) => ({ path, title, file }))).toEqual([
      { path: '', title: 'Home', file: 'index.md' },
      { path: 'deploy', title: 'Deployments', file: 'deploy.md' },
    ]);
    expect(site.warnings).toEqual([]);
  });

  it('renders Markdown with tables, and gives the headings an ID', () => {
    const article = buildDocs({ mkdocs, docs }).pages[1].article(reader);

    expect(article).toContain('<h1 id="deploy">Deploy</h1>');
    expect(article).toContain('<h2 id="rollbacks-more">Rollbacks &amp; more</h2>');
    expect(article).toContain('<table>');
  });

  it('turns a link to a file into a link to its page in the reader', () => {
    const article = buildDocs({ mkdocs, docs }).pages[0].article(reader);

    expect(article).toContain(`href="${reader}/deploy/#rollbacks"`);
    expect(article).toContain('<code>make dev</code>');
  });

  it('leaves links to other places and to files that are not there', () => {
    const site = buildDocs({
      mkdocs,
      docs: { ...docs, 'index.md': '[a](https://example.com/a.md) [b](missing.md)' },
    });

    const article = site.pages[0].article(reader);
    expect(article).toContain('href="https://example.com/a.md"');
    expect(article).toContain('href="missing.md"');
  });

  it('cuts a page into sections for the search, without the signs of Markdown', () => {
    const [home, deploy] = buildDocs({ mkdocs, docs }).pages;

    expect(home.sections).toEqual([
      { title: 'Shop API', anchor: '', text: 'See the deployments and make dev .' },
    ]);
    expect(deploy.sections).toEqual([
      { title: 'Rollbacks & more', anchor: 'rollbacks-more', text: 'A B 1 2' },
    ]);
  });

  it('does not take a comment in a block of code for a heading', () => {
    const site = buildDocs({
      mkdocs,
      docs: { 'index.md': 'Start.\n\n```sh\n# a comment\nmake dev\n```\n\n## Next\n\nMore.' },
    });

    expect(site.pages[0].sections).toEqual([
      { title: 'Home', anchor: '', text: 'Start. a comment make dev' },
      { title: 'Next', anchor: 'next', text: 'More.' },
    ]);
  });

  it('does not render HTML that the Markdown has', () => {
    const site = buildDocs({ mkdocs, docs: { 'index.md': '<script>alert(1)</script>' } });

    expect(site.pages[0].article(reader)).not.toContain('<script>');
  });

  it('takes all files when there is no navigation, the index first', () => {
    const site = buildDocs({
      mkdocs: 'site_name: Shop API\n',
      docs: { 'deploy.md': '# Deploy it', 'index.md': 'No heading here.', 'about.md': '# About' },
    });

    expect(site.pages.map(({ file, title }) => `${file}: ${title}`)).toEqual([
      'index.md: index.md',
      'about.md: About',
      'deploy.md: Deploy it',
    ]);
    expect(site.warnings).toEqual([]);
  });

  it('warns about files that the navigation has and the directory has not', () => {
    const site = buildDocs({
      mkdocs: 'site_name: Shop API\nnav:\n  - Home: index.md\n  - Runbook: runbook.md\n',
      docs,
    });

    expect(site.pages.map((page) => `${page.file}: ${page.listed}`)).toEqual([
      'index.md: true',
      'deploy.md: false',
    ]);
    expect(site.warnings).toEqual([
      'The navigation has runbook.md, and the directory docs has no such file.',
      'deploy.md is not in the navigation. Its page is built, and the navigation has no link to it.',
    ]);
  });

  it('warns about a documentation without a first page', () => {
    const site = buildDocs({ mkdocs: 'site_name: Shop API\n', docs: { 'deploy.md': '# Deploy' } });

    expect(site.warnings).toEqual([
      'The directory docs has no index.md, the documentation has no first page.',
    ]);
  });

  it('fails for an mkdocs.yml that MkDocs cannot use', () => {
    expect(() => buildDocs({ mkdocs: 'site_name: [', docs })).toThrow(/^mkdocs.yml is not YAML/);
    expect(() => buildDocs({ mkdocs: '- a list', docs })).toThrow('mkdocs.yml must have keys');
    expect(() => buildDocs({ mkdocs: 'nav: []', docs })).toThrow('mkdocs.yml needs a `site_name`.');
    expect(() => buildDocs({ mkdocs: 'site_name: A\nnav: index.md', docs })).toThrow(
      '`nav` of mkdocs.yml must be a list.',
    );
    expect(() => buildDocs({ mkdocs: 'site_name: A\nnav:\n  - A: [b]', docs })).toThrow(
      'An item of `nav` must look like',
    );
  });
});

describe('slug', () => {
  it('makes the ID of a heading from its text', () => {
    expect(slug('The API answers with 500')).toBe('the-api-answers-with-500');
    expect(slug('Rollbacks & more')).toBe('rollbacks-more');
  });
});
