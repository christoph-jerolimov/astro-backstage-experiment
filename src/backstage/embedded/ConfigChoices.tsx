import type { JsonObject } from '@backstage/types';
import { toYaml } from './toYaml';

export interface ConfigChoice {
  label: string;
  /** What this config does, in one sentence. */
  description: string;
}

export interface ConfigChoicesProps {
  /** The name of the group of buttons, for assistive technology. */
  label: string;
  choices: ConfigChoice[];
  selected: number;
  onSelect: (index: number) => void;
  /** The config of the selected choice, shown as it looks in an `app-config.yaml`. */
  config?: JsonObject;
}

/**
 * Buttons that choose between configs or viewers of an app, above the app. This is a part of the blog
 * and not of the Backstage app: it uses the styles of the blog.
 */
export default function ConfigChoices({
  label,
  choices,
  selected,
  onSelect,
  config,
}: ConfigChoicesProps) {
  return (
    <div className="border-b border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-950">
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {choices.map((choice, index) => (
          <button
            key={choice.label}
            type="button"
            aria-pressed={index === selected}
            onClick={() => onSelect(index)}
            className={
              index === selected
                ? 'rounded-full bg-indigo-600 px-3 py-1 font-medium text-white dark:bg-indigo-500'
                : 'rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }
          >
            {choice.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-slate-600 dark:text-slate-300">{choices[selected].description}</p>
      {config && (
        <pre
          aria-label="app-config.yaml"
          className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {toYaml(config)}
        </pre>
      )}
    </div>
  );
}
