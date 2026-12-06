import {
  AppRootElementBlueprint,
  coreApis,
  createFrontendModule,
  useApi,
} from '@backstage/frontend-plugin-api';
import { useEffect } from 'react';
import { THEME_STORAGE_KEY } from '../../theme';

/** True if the blog should be dark for a theme of Backstage. Without a theme the system decides. */
export function wantsDark(themeId: string | undefined, systemDark: boolean): boolean {
  if (themeId === 'dark') return true;
  if (themeId === 'light') return false;
  return systemDark;
}

/**
 * Tells the blog about a theme that was chosen in the app, on the settings page. The blog and
 * Backstage keep the theme under the same key of the local storage, see `src/theme.ts`. A
 * change in the same window has no event of the browser, so this element sends one. The theme
 * toggle of the blog listens to it.
 */
function BlogThemeSync() {
  const appThemeApi = useApi(coreApis.appTheme);

  useEffect(() => {
    const subscription = appThemeApi.activeThemeId$().subscribe((themeId) => {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const blogIsDark = document.documentElement.classList.contains('dark');
      // Only a difference is news. The blog sends the same event for its own toggle, and the
      // app follows it: without this check the two would answer each other forever.
      if (wantsDark(themeId, systemDark) !== blogIsDark) {
        window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));
      }
    });
    return () => subscription.unsubscribe();
  }, [appThemeApi]);

  return null;
}

/** For apps with the settings page of Backstage, where a person can choose the theme. */
export const blogThemeSyncModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    AppRootElementBlueprint.make({
      name: 'blog-theme-sync',
      params: { element: <BlogThemeSync /> },
    }),
  ],
});
