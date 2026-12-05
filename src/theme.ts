export type Theme = 'light' | 'dark';

/**
 * The `localStorage` key of the theme the reader picked with the theme toggle. Backstage
 * stores its theme under the same key and with the same values, this is how the embedded
 * Backstage apps get the theme of the blog.
 */
export const THEME_STORAGE_KEY = 'theme';

interface ThemeStorage {
  getItem(key: string): string | null;
}

/** Returns the theme the reader picked, or `null` if the system preference applies. */
export function readStoredTheme(storage?: ThemeStorage): Theme | null {
  try {
    const stored = (storage ?? localStorage).getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    // Accessing the storage throws when it is blocked by the browser.
    return null;
  }
}
