import { micromark } from 'micromark';
import { gfm, gfmHtml } from 'micromark-extension-gfm';
import { parse } from 'yaml';

/** The files of the documentation in a repository: `mkdocs.yml`, and the files in `docs`. */
export interface DocsFiles {
  mkdocs: string;
  /** The Markdown files by their name in the directory `docs`, like `index.md`. */
  docs: Record<string, string>;
}

export interface BuiltPage {
  /** The path of the page in the built documentation, empty for `index.md`. */
  path: string;
  /** The title of the page in the navigation. */
  title: string;
  /** The Markdown file that the page is made of. */
  file: string;
  /** Whether the navigation has a link to the page. */
  listed: boolean;
  /** The parts of the page for the search: one for every heading, as MkDocs writes them. */
  sections: { title: string; anchor: string; text: string }[];
  /** The text of the page as HTML. Links to other files are links to their pages. */
  article(readerPath: string): string;
}

export interface BuiltSite {
  name: string;
  description: string;
  pages: BuiltPage[];
  /** What MkDocs would warn about. The site is built all the same. */
  warnings: string[];
}

/** The ID of a heading, as MkDocs makes it from the text. */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 -]+/g, '')
    .trim()
    .replace(/[ -]+/g, '-');

const pathOf = (file: string) => file.replace(/\.md$/, '').replace(/(^|\/)index$/, '');

/** The first heading of a file, the title of a page that the navigation does not name. */
const headingOf = (markdown: string) => /^#\s+(.+)$/m.exec(markdown)?.[1].trim();

function navOf(nav: unknown): { title?: string; file: string }[] {
  if (!Array.isArray(nav)) throw new Error('`nav` of mkdocs.yml must be a list.');
  return nav.map((item) => {
    if (typeof item === 'string') return { file: item };
    const entries = item && typeof item === 'object' ? Object.entries(item) : [];
    if (entries.length !== 1 || typeof entries[0][1] !== 'string') {
      throw new Error('An item of `nav` must look like `- Title: file.md`.');
    }
    return { title: entries[0][0], file: entries[0][1] };
  });
}

/**
 * Builds the pages of a documentation, in small what MkDocs does: `mkdocs.yml` has the name
 * and the navigation, and every Markdown file in `docs` becomes a page.
 */
export function buildDocs({ mkdocs, docs }: DocsFiles): BuiltSite {
  let config: unknown;
  try {
    config = parse(mkdocs);
  } catch (error) {
    throw new Error(
      `mkdocs.yml is not YAML: ${(error as Error).message.split('\n')[0].replace(/:$/, '.')}`,
    );
  }
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('mkdocs.yml must have keys like `site_name`.');
  }
  const { site_name: name, site_description: description, nav } = config as Record<string, unknown>;
  if (typeof name !== 'string' || !name) {
    throw new Error('mkdocs.yml needs a `site_name`.');
  }

  const warnings: string[] = [];
  // Without a navigation, MkDocs takes all files: the index first, the others by their name.
  const items =
    nav === undefined
      ? Object.keys(docs)
          .sort((a, b) => Number(pathOf(a) !== '') - Number(pathOf(b) !== '') || a.localeCompare(b))
          .map((file) => ({ file, title: undefined as string | undefined }))
      : navOf(nav);
  const built = items
    .filter(({ file }) => {
      if (file in docs) return true;
      warnings.push(`The navigation has ${file}, and the directory docs has no such file.`);
      return false;
    })
    .map((item) => ({ ...item, listed: true }));
  for (const file of Object.keys(docs)) {
    if (!built.some((item) => item.file === file)) {
      warnings.push(
        `${file} is not in the navigation. Its page is built, and the navigation has no link to it.`,
      );
      built.push({ file, title: undefined, listed: false });
    }
  }
  if (!built.some(({ file }) => pathOf(file) === '')) {
    warnings.push('The directory docs has no index.md, the documentation has no first page.');
  }

  const pages = built.map(({ file, title, listed }) => ({
    path: pathOf(file),
    title: title ?? headingOf(docs[file]) ?? file,
    file,
    listed,
    sections: sectionsOf(docs[file], title ?? headingOf(docs[file]) ?? file),
    article: (readerPath: string) => renderMarkdown(docs[file], docs, readerPath),
  }));
  return {
    name,
    description: typeof description === 'string' ? description : '',
    pages,
    warnings,
  };
}

/** Cuts a file at its headings. The part before the first heading has the title of the page. */
function sectionsOf(markdown: string, pageTitle: string) {
  const sections = [{ title: pageTitle, anchor: '', lines: [] as string[] }];
  let code = false;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) code = !code;
    const heading = code ? null : /^(#{1,6})\s+(.+)$/.exec(line);
    if (!heading) {
      sections[sections.length - 1].lines.push(line);
    } else if (
      heading[1] === '#' &&
      sections.length === 1 &&
      sections[0].lines.join('').trim() === ''
    ) {
      // The first heading is the title of the page. Its section has no anchor.
      sections[0].title = heading[2].trim();
    } else {
      sections.push({ title: heading[2].trim(), anchor: slug(heading[2]), lines: [] });
    }
  }
  return sections
    .map(({ title, anchor, lines }) => ({ title, anchor, text: textOf(lines.join('\n')) }))
    .filter((section) => section.text !== '');
}

/** The text of a file without the signs of Markdown. */
function textOf(markdown: string): string {
  return (
    markdown
      .split('\n')
      // The line between the head and the body of a table, and the fence of a code block.
      .filter((line) => !/^[-:| ]+$/.test(line) && !line.startsWith('```'))
      // The sign of an item of a list.
      .map((line) => line.replace(/^\s*([-+*]|\d+\.)\s+/, ''))
      .join(' ')
      // The target of a link, and the signs for headings, lists, code, tables and links.
      .replace(/\]\([^)]*\)/g, ' ')
      .replace(/[#*`|[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/** Renders Markdown, with IDs for the headings and with links between the pages. */
function renderMarkdown(markdown: string, docs: Record<string, string>, readerPath: string) {
  const html = micromark(markdown, { extensions: [gfm()], htmlExtensions: [gfmHtml()] });
  return (
    html
      // A heading gets an ID, so that links can lead to it.
      .replace(/<h([1-6])>(.*?)<\/h\1>/g, (_all, level: string, content: string) => {
        // The text of the heading, without its tags and without characters like `&amp;`.
        const text = content.replace(/<[^>]+>|&[a-z]+;/g, '');
        return `<h${level} id="${slug(text)}">${content}</h${level}>`;
      })
      // A link to a Markdown file becomes a link to the page that is built from the file.
      .replace(/href="([^":#]+\.md)(#[^"]*)?"/g, (all, file: string, hash = '') => {
        if (!(file in docs)) return all;
        const path = pathOf(file);
        return `href="${readerPath}/${path ? `${path}/` : ''}${hash}"`;
      })
  );
}
