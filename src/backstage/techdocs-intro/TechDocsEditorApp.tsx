import { useMemo, useState } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { buildDocs, type BuiltSite, type DocsFiles } from './buildDocs';
import { docsExtensions, docsFeatures, READER, shopApiFiles } from './docsWorld';

/** The files of the repository that the editor has, by their path in the repository. */
const paths = ['docs/index.md', 'docs/deploy.md', 'docs/runbook.md', 'mkdocs.yml'] as const;
type Path = (typeof paths)[number];

const start: Record<Path, string> = {
  'docs/index.md': shopApiFiles.docs['index.md'],
  'docs/deploy.md': shopApiFiles.docs['deploy.md'],
  'docs/runbook.md': shopApiFiles.docs['runbook.md'],
  'mkdocs.yml': shopApiFiles.mkdocs,
};

const filesOf = (texts: Record<Path, string>): DocsFiles => ({
  mkdocs: texts['mkdocs.yml'],
  docs: Object.fromEntries(
    paths
      .filter((path) => path.startsWith('docs/'))
      // A file without text is a file that was deleted.
      .filter((path) => texts[path].trim() !== '')
      .map((path) => [path.slice('docs/'.length), texts[path]]),
  ),
});

const tab = (selected: boolean) =>
  `rounded-full px-3 py-1 font-mono text-xs ${
    selected
      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
  }`;

/**
 * The files of the documentation to change, and the reader of TechDocs with what a build
 * makes of them.
 */
export default function TechDocsEditorApp() {
  const [texts, setTexts] = useState(start);
  const [open, setOpen] = useState<Path>('docs/index.md');
  const [built, setBuilt] = useState<{ site: BuiltSite; number: number }>(() => ({
    site: buildDocs(filesOf(start)),
    number: 1,
  }));
  const [error, setError] = useState<string>();

  const build = () => {
    try {
      const site = buildDocs(filesOf(texts));
      setBuilt((earlier) => ({ site, number: earlier.number + 1 }));
      setError(undefined);
    } catch (problem) {
      setError((problem as Error).message);
    }
  };

  const features = useMemo(() => docsFeatures(built.site), [built]);
  const { pages, warnings } = built.site;

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id="docs-files" className="font-medium">
          The files of the repository
        </p>
        <div role="tablist" aria-labelledby="docs-files" className="mt-3 flex flex-wrap gap-2">
          {paths.map((path) => (
            <button
              key={path}
              type="button"
              role="tab"
              aria-selected={path === open}
              className={tab(path === open)}
              onClick={() => setOpen(path)}
            >
              {path}
            </button>
          ))}
        </div>
        <textarea
          aria-label={`The text of ${open}`}
          className="mt-3 block h-56 w-full rounded-md border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          spellCheck={false}
          value={texts[open]}
          onChange={(event) => setTexts({ ...texts, [open]: event.target.value })}
        />
        <button
          type="button"
          className="mt-3 rounded-md bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          onClick={build}
        >
          Build the documentation
        </button>
        {error && (
          <p role="alert" className="mt-3 text-red-700 dark:text-red-400">
            The build failed, the reader shows the build before it. {error}
          </p>
        )}
        <p id="docs-build" role="status" className="mt-3">
          Build {built.number} has {pages.length} {pages.length === 1 ? 'page' : 'pages'}:{' '}
          {pages.map((page) => page.file).join(', ')}.
        </p>
        {warnings.length > 0 && (
          <ul aria-label="Warnings of the build" className="mt-2 list-disc pl-5">
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        )}
      </div>
      <EmbeddedBackstageApp
        key={built.number}
        title="Docs editor app"
        features={features}
        extensions={docsExtensions}
        initialPath={READER}
      />
    </div>
  );
}
