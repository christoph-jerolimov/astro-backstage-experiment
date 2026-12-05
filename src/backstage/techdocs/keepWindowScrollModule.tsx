import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { AppRootWrapperBlueprint } from '@backstage/plugin-app-react';
import { useLayoutEffect, type ReactNode } from 'react';

/**
 * In a regular app the reader of TechDocs has the window for itself. For every page of the
 * documentation it scrolls the window to the top, and then to the first `header` of the
 * document. In a post that is the header of the blog, and the app would be out of sight.
 * While an app with this wrapper is on the page, both calls do nothing.
 */
function KeepWindowScroll({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const header = document.querySelector('header');
    const scroll = window.scroll;
    window.scroll = () => {};
    if (header) header.scrollIntoView = () => {};
    return () => {
      window.scroll = scroll;
      // Removes the function of this element, the one of all elements is used again.
      if (header) delete (header as Partial<HTMLElement>).scrollIntoView;
    };
  }, []);
  return <>{children}</>;
}

export const keepWindowScrollModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    AppRootWrapperBlueprint.make({
      name: 'keep-window-scroll',
      params: { component: KeepWindowScroll },
    }),
  ],
});
