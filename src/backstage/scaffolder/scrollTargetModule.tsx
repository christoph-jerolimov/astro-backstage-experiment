import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { AppRootWrapperBlueprint } from '@backstage/plugin-app-react';
import type { ReactNode } from 'react';

/**
 * The form of a template scrolls to the top for every step: its closest parent that can
 * scroll, or else the window. In a regular app that is the right thing to do. An app in a post
 * must not scroll the post, this wrapper is a parent that can scroll, by one hidden pixel.
 */
function ScrollTarget({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: 'relative', overflowY: 'auto', scrollbarWidth: 'none' }}>
      {children}
      <div aria-hidden style={{ position: 'absolute', top: '100%', width: 1, height: 1 }} />
    </div>
  );
}

export const scrollTargetModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    AppRootWrapperBlueprint.make({
      name: 'scroll-target',
      params: { component: ScrollTarget },
    }),
  ],
});
