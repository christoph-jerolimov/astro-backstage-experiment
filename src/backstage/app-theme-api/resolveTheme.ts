import type { AppTheme } from '@backstage/frontend-plugin-api';

/**
 * The theme that the app renders. The app theme API only has the selection of the user, which
 * can be empty. The app then takes a theme that fits the color scheme of the system. This is
 * the rule of the `app` plugin, a plugin that needs the theme in use applies it as well.
 */
export function resolveTheme(
  activeThemeId: string | undefined,
  prefersDark: boolean,
  themes: AppTheme[],
): AppTheme | undefined {
  return (
    // A selected theme that is not installed any more counts as no selection.
    themes.find((theme) => theme.id === activeThemeId) ??
    (prefersDark ? themes.find((theme) => theme.variant === 'dark') : undefined) ??
    themes.find((theme) => theme.variant === 'light') ??
    themes[0]
  );
}

/**
 * Colors for a chart. A canvas or an image doesn't follow the CSS of a theme, the plugin picks
 * its colors by the variant of the theme.
 */
export function chartColors(variant: AppTheme['variant']): string[] {
  return variant === 'dark' ? ['#7dd3fc', '#fcd34d', '#f9a8d4'] : ['#0369a1', '#b45309', '#be185d'];
}
