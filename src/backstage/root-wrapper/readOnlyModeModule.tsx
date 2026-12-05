import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { AppRootWrapperBlueprint } from '@backstage/plugin-app-react';
import { Alert } from '@backstage/ui';
import { useMemo, useState, type ReactNode } from 'react';
import { ReadOnlyModeContext } from './readOnlyMode';

/**
 * Rendered around the layout of the app, with the navigation and all pages as its children.
 * It provides a context to all of them, and it can render something around them as well.
 */
function ReadOnlyModeProvider({ children }: { children: ReactNode }) {
  const [readOnly, setReadOnly] = useState(false);
  const value = useMemo(() => ({ readOnly, setReadOnly }), [readOnly]);
  return (
    <ReadOnlyModeContext.Provider value={value}>
      {readOnly && (
        <Alert role="alert" status="warning" icon title="The app is in read-only mode." />
      )}
      {children}
    </ReadOnlyModeContext.Provider>
  );
}

const readOnlyModeWrapper = AppRootWrapperBlueprint.make({
  name: 'read-only-mode',
  params: {
    component: ReadOnlyModeProvider,
  },
});

/** App root wrappers can only be installed in the `app` plugin, with a module. */
export const readOnlyModeModule = createFrontendModule({
  pluginId: 'app',
  extensions: [readOnlyModeWrapper],
});
