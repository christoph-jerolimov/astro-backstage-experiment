import { createFrontendModule, type AppTheme } from '@backstage/frontend-plugin-api';
import { ThemeBlueprint } from '@backstage/plugin-app-react';
import { RiMoonLine, RiSunLine } from '@remixicon/react';
import type { CSSProperties, ReactNode } from 'react';

/** The design tokens of Backstage UI are CSS variables, a theme gives them other values. */
type Tokens = Record<`--bui-${string}`, string>;

const sunriseTokens: Tokens = {
  '--bui-bg-app': '#fff7ed',
  '--bui-bg-neutral-1': '#ffedd5',
  '--bui-bg-solid': '#c2410c',
  '--bui-bg-solid-hover': '#9a3412',
  '--bui-bg-solid-pressed': '#7c2d12',
  '--bui-fg-solid': '#ffffff',
  '--bui-fg-primary': '#431407',
  '--bui-fg-secondary': '#9a3412',
  '--bui-border-1': '#fdba74',
};

const midnightTokens: Tokens = {
  '--bui-bg-app': '#1e1b4b',
  '--bui-bg-neutral-1': '#312e81',
  '--bui-bg-solid': '#a5b4fc',
  '--bui-bg-solid-hover': '#c7d2fe',
  '--bui-bg-solid-pressed': '#e0e7ff',
  '--bui-fg-solid': '#1e1b4b',
  '--bui-fg-primary': '#eef2ff',
  '--bui-fg-secondary': '#a5b4fc',
  '--bui-border-1': '#4f46e5',
};

/**
 * The provider of a theme is rendered around the whole app. `data-theme-mode` selects the
 * light or dark tokens of Backstage UI for everything inside of the element, the style
 * replaces some of them.
 */
function createProvider(mode: 'light' | 'dark', tokens: Tokens) {
  const style = {
    ...tokens,
    background: 'var(--bui-bg-app)',
    color: 'var(--bui-fg-primary)',
  } as CSSProperties;
  return function ThemeProvider({ children }: { children: ReactNode }) {
    return (
      <div data-theme-mode={mode} style={style}>
        {children}
      </div>
    );
  };
}

const sunriseTheme: AppTheme = {
  // The ID a theme is selected with. The blog stores `light` or `dark` for the embedded apps.
  id: 'light',
  title: 'Sunrise',
  variant: 'light',
  icon: <RiSunLine />,
  Provider: createProvider('light', sunriseTokens),
};

const midnightTheme: AppTheme = {
  id: 'dark',
  title: 'Midnight',
  variant: 'dark',
  icon: <RiMoonLine />,
  Provider: createProvider('dark', midnightTokens),
};

/**
 * The `app` plugin comes with the extensions `theme:app/light` and `theme:app/dark`. These two
 * have the same names and replace them, a theme with another name is added to the app.
 */
export const brandThemesModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ThemeBlueprint.make({ name: 'light', params: { theme: sunriseTheme } }),
    ThemeBlueprint.make({ name: 'dark', params: { theme: midnightTheme } }),
  ],
});
