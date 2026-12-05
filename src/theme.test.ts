import { describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY, readStoredTheme } from './theme';

function storage(value: string | null) {
  return { getItem: (key: string) => (key === THEME_STORAGE_KEY ? value : null) };
}

describe('readStoredTheme', () => {
  it('returns the stored theme', () => {
    expect(readStoredTheme(storage('light'))).toBe('light');
    expect(readStoredTheme(storage('dark'))).toBe('dark');
  });

  it('returns null without a stored theme', () => {
    expect(readStoredTheme(storage(null))).toBeNull();
  });

  it('ignores unknown values', () => {
    expect(readStoredTheme(storage('blue'))).toBeNull();
  });

  it('returns null when the storage is blocked', () => {
    const blocked = {
      getItem: () => {
        throw new Error('The operation is insecure.');
      },
    };
    expect(readStoredTheme(blocked)).toBeNull();
  });
});
