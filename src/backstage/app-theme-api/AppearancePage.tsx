import { coreApis, useApi, type AppThemeApi } from '@backstage/frontend-plugin-api';
import { Box, Flex, Text, ToggleButton, ToggleButtonGroup } from '@backstage/ui';
import { useEffect, useState } from 'react';
import { chartColors, resolveTheme } from './resolveTheme';

/** The ID of the selected theme, `undefined` when the user selected none. */
function useActiveThemeId(appThemeApi: AppThemeApi): string | undefined {
  const [themeId, setThemeId] = useState(appThemeApi.getActiveThemeId());
  useEffect(() => {
    // The observable sends the current selection first, and then every change.
    const subscription = appThemeApi.activeThemeId$().subscribe(setThemeId);
    return () => subscription.unsubscribe();
  }, [appThemeApi]);
  return themeId;
}

/** True when the system of the user asks for dark colors. */
function usePrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => setPrefersDark(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return prefersDark;
}

/** The key of the button that clears the selection. No theme has an empty ID. */
const SYSTEM = '';

export function AppearancePage() {
  const appThemeApi = useApi(coreApis.appTheme);
  const themes = appThemeApi.getInstalledThemes();
  const activeThemeId = useActiveThemeId(appThemeApi);
  const theme = resolveTheme(activeThemeId, usePrefersDark(), themes);

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <ToggleButtonGroup
          aria-label="Theme"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[activeThemeId ?? SYSTEM]}
          onSelectionChange={(keys) => {
            const [key] = [...keys];
            // `undefined` clears the selection, the app follows the system again.
            appThemeApi.setActiveThemeId(key === SYSTEM ? undefined : String(key));
          }}
        >
          {themes.map(({ id, title }) => (
            <ToggleButton key={id} id={id} size="small">
              {title}
            </ToggleButton>
          ))}
          <ToggleButton id={SYSTEM} size="small">
            No selection
          </ToggleButton>
        </ToggleButtonGroup>
        <Text as="p" role="status" aria-label="Selection">
          getActiveThemeId(): <code>{JSON.stringify(activeThemeId) ?? 'undefined'}</code>
        </Text>
        <Flex direction="column" gap="1" role="list" aria-label="Installed themes">
          {themes.map(({ id, title, variant }) => (
            <Text key={id} as="p" color="secondary" role="listitem">
              {title}: id <code>{id}</code>, variant <code>{variant}</code>
              {id === theme?.id && ', in use'}
            </Text>
          ))}
        </Flex>
        {theme && (
          <Flex gap="2" align="center">
            <Text>Chart colors for a {theme.variant} theme:</Text>
            {chartColors(theme.variant).map((color) => (
              <span
                key={color}
                role="img"
                aria-label={color}
                style={{
                  width: '1.5rem',
                  height: '1.5rem',
                  borderRadius: '50%',
                  background: color,
                }}
              />
            ))}
          </Flex>
        )}
      </Flex>
    </Box>
  );
}
