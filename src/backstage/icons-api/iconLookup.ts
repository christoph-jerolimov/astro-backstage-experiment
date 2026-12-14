import type { IconElement, IconsApi } from '@backstage/frontend-plugin-api';

export interface FoundIcon {
  /** The key that had an icon. */
  key: string;
  icon: IconElement;
}

/**
 * Returns the icon of the first key that the app has an icon for. Data names an icon with a
 * string, and nobody checks that string: code that looks up a key has a fallback.
 */
export function findIcon(
  iconsApi: IconsApi,
  ...keys: (string | undefined)[]
): FoundIcon | undefined {
  for (const key of keys) {
    if (key === undefined) continue;
    const icon = iconsApi.icon(key);
    // `null` is an icon too, one that renders nothing. Only `undefined` says "no such key".
    if (icon !== undefined) return { key, icon };
  }
  return undefined;
}

/** The keys of the app that contain the text, in the order of the alphabet. */
export function searchIconKeys(iconsApi: IconsApi, text: string): string[] {
  const wanted = text.trim().toLowerCase();
  return iconsApi
    .listIconKeys()
    .filter((key) => key.toLowerCase().includes(wanted))
    .sort((a, b) => a.localeCompare(b));
}
