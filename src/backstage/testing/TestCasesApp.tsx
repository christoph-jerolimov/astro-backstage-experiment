import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { useEffect, useMemo, useRef, useState } from 'react';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { onCallApiRef, type OnCallApi } from '../first-plugin/api';
import { onCallPlugin } from '../first-plugin/step3';
import { cardCases } from './cases';

const upperFirst = (text: string) => text[0].toUpperCase() + text.slice(1);

const choices = cardCases.map((testCase) => ({
  label: upperFirst(testCase.name),
  description: `The test expects the text "${testCase.expected}"`,
}));

/** Gives the plugin the fake API of a case, as the test does with its `apis` option. */
const fakeApiModule = (api: OnCallApi) =>
  createFrontendModule({
    pluginId: 'on-call',
    extensions: [
      ApiBlueprint.make({
        params: (defineParams) => defineParams({ api: onCallApiRef, deps: {}, factory: () => api }),
      }),
    ],
  });

/**
 * Shows what the cases of `card.test.tsx` render. This is an app and not a test: it has
 * the catalog and the page of a component around the card. The fake API and the expected
 * text of each case are the ones of the test, and the check below the app looks for the
 * text as the test does.
 */
export default function TestCasesApp() {
  const [selected, setSelected] = useState(0);
  const [found, setFound] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const testCase = cardCases[selected];

  const features = useMemo<FrontendFeature[]>(
    () => [catalogPlugin, inMemoryCatalogModule, onCallPlugin, fakeApiModule(testCase.api)],
    [testCase],
  );

  // Looks for the expected text after every change of the app, as `findByText` does.
  useEffect(() => {
    const element = frame.current;
    if (!element) return undefined;
    const check = () => setFound(element.textContent?.includes(testCase.expected) ?? false);
    check();
    const observer = new MutationObserver(check);
    observer.observe(element, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [testCase]);

  return (
    <div>
      <ConfigChoices
        label="The case of the test"
        choices={choices}
        selected={selected}
        onSelect={(index) => {
          // Another case starts the app again, and the check with it. The selected case
          // changes nothing: the app stays, so no change of it would run the check again.
          if (index !== selected) {
            setFound(false);
            setSelected(index);
          }
        }}
      />
      <div ref={frame}>
        <EmbeddedBackstageApp
          key={selected}
          title="App for the cases of the test"
          features={features}
          extensions={smallCatalog}
          initialPath={catalogPaths.shopApi}
        />
      </div>
      <p
        id="test-check"
        role="status"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        {found ? (
          <>
            <span className="font-medium text-emerald-700 dark:text-emerald-400">Passed.</span> The
            text is in the app.
          </>
        ) : (
          <>
            <span className="font-medium">Waiting.</span> The text is not in the app.
          </>
        )}
      </p>
    </div>
  );
}
