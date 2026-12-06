import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { parse } from 'yaml';
import { MutableCatalog } from '../catalog/MutableCatalog';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { validateEntity } from '../portal/validateEntity';
import { catalogWith, scaffolderWith } from '../scaffolder/inMemoryScaffolder';
import { scaffolderPaths, smallScaffolder } from '../scaffolder/scaffolderConfig';
import type { TemplateEntity } from '../scaffolder/templateEntity';
import basics from './forms/basics.yaml?raw';
import choices from './forms/choices.yaml?raw';
import pages from './forms/pages.yaml?raw';
import rules from './forms/rules.yaml?raw';
import { shopEntities } from './templatesWorld';

const examples = [
  { label: 'Texts and numbers', text: basics },
  { label: 'Choices', text: choices },
  { label: 'Rules', text: rules },
  { label: 'Two pages', text: pages },
];

/** A template around the parameters of the editor. Its one step writes the values to the log. */
function templateWith(parameters: JsonValue): TemplateEntity {
  return {
    apiVersion: 'scaffolder.backstage.io/v1beta3',
    kind: 'Template',
    metadata: {
      namespace: 'default',
      name: 'form-example',
      title: 'A form',
      description: 'The form of the parameters above. The template writes the values to its log.',
    },
    spec: {
      type: 'example',
      owner: 'team-web',
      parameters: parameters as TemplateEntity['spec']['parameters'],
      steps: [
        {
          id: 'values',
          name: 'Show the values',
          action: 'debug:log',
          input: { message: '${{ parameters | dump }}' },
        },
      ],
    },
  };
}

/** Reads the text of the editor. Throws when a template can not have these parameters. */
async function read(text: string): Promise<TemplateEntity> {
  const parameters: JsonValue = parse(text);
  const pages = Array.isArray(parameters) ? parameters : [parameters];
  if (pages.length === 0 || pages.some((page) => typeof page !== 'object' || page === null)) {
    throw new Error('The parameters are a list, with an object for every page of the form');
  }
  const template = templateWith(parameters);
  await validateEntity(template);
  return template;
}

const button =
  'rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

/**
 * An editor for the parameters of a template above the scaffolder. The app has one template
 * with these parameters, and shows its form.
 */
export default function TemplateFormApp() {
  const [text, setText] = useState(examples[0].text);
  const [shown, setShown] = useState(() => ({
    template: templateWith(parse(examples[0].text)),
    version: 0,
  }));
  const [error, setError] = useState<string>();

  const features = useMemo(
    () => [
      ...catalogWith(new MutableCatalog([...shopEntities, shown.template]).api),
      ...scaffolderWith([shown.template], {
        'debug:log': ({ input, log }) => log(String(input.message)),
      }),
    ],
    [shown],
  );

  const show = async (parameters: string) => {
    try {
      const template = await read(parameters);
      setShown((current) => ({ template, version: current.version + 1 }));
      setError(undefined);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : String(reason));
    }
  };

  const count = [shown.template.spec.parameters ?? []].flat().length;

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <div role="group" aria-label="Example forms" className="flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example.label}
              type="button"
              className={button}
              onClick={() => {
                setText(example.text);
                void show(example.text);
              }}
            >
              {example.label}
            </button>
          ))}
        </div>
        <textarea
          aria-label="The parameters of the template"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={16}
          spellCheck={false}
          className="mt-3 block w-full rounded-md border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void show(text)}
            className="rounded-full bg-indigo-600 px-4 py-1 font-medium text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Show the form
          </button>
          {error ? (
            <p role="alert" className="text-red-700 dark:text-red-400">
              These are not the parameters of a template. {error}
            </p>
          ) : (
            <p role="status">
              The form has {count} {count === 1 ? 'page' : 'pages'}, and a page to review the
              values.
            </p>
          )}
        </div>
      </div>
      <EmbeddedBackstageApp
        key={shown.version}
        title="Template form app"
        features={features}
        extensions={smallScaffolder}
        initialPath={scaffolderPaths.template('form-example')}
      />
    </div>
  );
}
