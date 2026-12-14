import type { AppTheme } from '@backstage/frontend-plugin-api';
import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it } from 'vitest';
import { chartColors, resolveTheme } from './resolveTheme';

const theme = (id: string, variant: AppTheme['variant']): AppTheme => ({
  id,
  title: id,
  variant,
  Provider: ({ children }) => <>{children}</>,
});

const themes = [theme('light', 'light'), theme('dark', 'dark'), theme('night', 'dark')];

describe('resolveTheme', () => {
  it('takes the selected theme', () => {
    // An app theme API in memory, with the themes and the selection of the test.
    const appThemeApi = mockApis.appTheme({ themes, activeThemeId: 'night' });

    const resolve = () =>
      resolveTheme(appThemeApi.getActiveThemeId(), false, appThemeApi.getInstalledThemes());
    expect(resolve()?.id).toBe('night');

    appThemeApi.setActiveThemeId(undefined);
    expect(resolve()?.id).toBe('light');
  });

  it('follows the system without a selection, or with a theme that is not installed', () => {
    expect(resolveTheme(undefined, true, themes)?.id).toBe('dark');
    expect(resolveTheme(undefined, false, themes)?.id).toBe('light');
    expect(resolveTheme('gone', true, themes)?.id).toBe('dark');
  });

  it('takes what is there when no theme fits', () => {
    expect(resolveTheme(undefined, false, [theme('night', 'dark')])?.id).toBe('night');
    expect(resolveTheme(undefined, true, [])).toBeUndefined();
  });
});

describe('chartColors', () => {
  it('has other colors for a dark background', () => {
    expect(chartColors('dark')).not.toEqual(chartColors('light'));
    expect(chartColors('dark')).toHaveLength(chartColors('light').length);
  });
});
