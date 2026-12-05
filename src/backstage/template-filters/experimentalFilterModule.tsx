import {
  createFrontendModule,
  PluginHeaderActionBlueprint,
  PluginWrapperBlueprint,
} from '@backstage/frontend-plugin-api';
import { ScaffolderTemplateFilterBlueprint } from '@backstage/plugin-scaffolder-react/alpha';
import { Switch } from '@backstage/ui';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

interface Preview {
  enabled: boolean;
  setEnabled(enabled: boolean): void;
}

const PreviewContext = createContext<Preview>({ enabled: false, setEnabled: () => {} });

function usePreviewValue(): Preview {
  const [enabled, setEnabled] = useState(false);
  return { enabled, setEnabled };
}

function PreviewProvider({ value, children }: { value: Preview; children: ReactNode }) {
  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>;
}

function PreviewSwitch() {
  const { enabled, setEnabled } = useContext(PreviewContext);
  return <Switch label="Experimental templates" isSelected={enabled} onChange={setEnabled} />;
}

export const experimentalFilterModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [
    ScaffolderTemplateFilterBlueprint.make({
      params: {
        // A hook, called by the list of templates. It returns the filter for this viewer.
        useTemplateFilter: () => {
          const { enabled } = useContext(PreviewContext);
          return useCallback(
            (template) => enabled || !template.metadata.tags?.includes('experimental'),
            [enabled],
          );
        },
      },
    }),
    // The choice of the viewer: state for all extensions of the scaffolder plugin, and a
    // switch in the header of its pages.
    PluginWrapperBlueprint.make({
      params: (defineParams) =>
        defineParams({
          loader: async () => ({
            useWrapperValue: usePreviewValue,
            component: PreviewProvider,
          }),
        }),
    }),
    PluginHeaderActionBlueprint.make({
      params: { loader: async () => <PreviewSwitch /> },
    }),
  ],
});
