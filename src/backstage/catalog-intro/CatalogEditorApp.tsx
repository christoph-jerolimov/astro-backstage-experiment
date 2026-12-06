import { stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import { useMemo, useState } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { catalogFiles } from '../portal/portalCatalog';
import { validateEntity } from '../portal/validateEntity';
import { catalogExtensions, catalogFeaturesOf } from './catalogFeatures';
import api from './examples/api.yaml?raw';
import component from './examples/component.yaml?raw';
import noType from './examples/no-type.yaml?raw';
import team from './examples/team.yaml?raw';
import unknownOwner from './examples/unknown-owner.yaml?raw';

const examples = [
  { label: 'A component', text: component },
  { label: 'An API', text: api },
  { label: 'A team and a person', text: team },
  { label: 'An owner that is missing', text: unknownOwner },
  { label: 'A component without a type', text: noType },
];

/** The entities of the other files of the shop, before the catalog adds relations. */
const others = Object.values(catalogFiles).flatMap(parseCatalog);

interface Registered {
  /** The catalog with the entities of the file, and the entities of the file alone. */
  entities: Entity[];
  fromFile: Entity[];
}

/** What the catalog backend does with a file: read it, check it, and add the relations. */
async function register(text: string): Promise<Registered> {
  const fromFile = parseCatalog(text);
  if (fromFile.length === 0) {
    throw new Error('The file has no entity');
  }
  for (const entity of fromFile) {
    await validateEntity(entity);
  }
  // An entity of the file replaces one with the same kind and name.
  const refs = new Set(fromFile.map((entity) => stringifyEntityRef(entity)));
  const kept = others.filter((entity) => !refs.has(stringifyEntityRef(entity)));
  return { entities: addRelations([...kept, ...fromFile]), fromFile };
}

function pathOf(entity: Entity): string {
  const { kind, metadata } = entity;
  return `/catalog/${metadata.namespace}/${kind.toLowerCase()}/${metadata.name}`;
}

const button =
  'rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

/**
 * An editor for a `catalog-info.yaml` above a catalog. The catalog has the entities of the
 * shop and the ones of the file, and shows the page of the first entity of the file.
 */
export default function CatalogEditorApp() {
  const [text, setText] = useState(examples[0].text);
  // The file that the catalog has read, and how often it has read one.
  const [registered, setRegistered] = useState<Registered & { version: number }>(() => {
    const fromFile = parseCatalog(examples[0].text);
    return { entities: addRelations([...others, ...fromFile]), fromFile, version: 0 };
  });
  const [error, setError] = useState<string>();

  const features = useMemo(() => catalogFeaturesOf(registered.entities), [registered]);

  const read = async (file: string) => {
    try {
      const next = await register(file);
      setRegistered((current) => ({ ...next, version: current.version + 1 }));
      setError(undefined);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    }
  };

  const names = registered.fromFile.map(
    (entity) => `${entity.kind} ${entity.metadata.title ?? entity.metadata.name}`,
  );

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <div role="group" aria-label="Examples" className="flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example.label}
              type="button"
              className={button}
              onClick={() => {
                setText(example.text);
                void read(example.text);
              }}
            >
              {example.label}
            </button>
          ))}
        </div>
        <textarea
          aria-label="catalog-info.yaml"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={16}
          spellCheck={false}
          className="mt-3 block w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void read(text)}
            className="rounded-full bg-indigo-600 px-4 py-1 font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Read the file
          </button>
          {error ? (
            <p role="alert" className="text-red-700 dark:text-red-400">
              The catalog does not take this file. {error}
            </p>
          ) : (
            <p role="status">
              The catalog has {registered.entities.length} entities. From this file:{' '}
              {names.join(', ')}.
            </p>
          )}
        </div>
      </div>
      <EmbeddedBackstageApp
        key={registered.version}
        title="Catalog editor app"
        features={features}
        extensions={catalogExtensions}
        initialPath={pathOf(registered.fromFile[0])}
      />
    </div>
  );
}
