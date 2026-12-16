import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ConfiguredHeaderApp from './ConfiguredHeaderApp';
import HeaderApp from './HeaderApp';

afterEach(cleanup);

const itemIds = (header: HTMLElement) =>
  [...header.querySelectorAll('[data-header-item]')].map((item) =>
    item.getAttribute('data-header-item'),
  );

describe('HeaderApp', () => {
  it('renders the items of the app and of the plugins in the header', async () => {
    render(<HeaderApp />);

    const header = await screen.findByRole('banner', {}, { timeout: 20_000 });
    await within(header).findByRole('button', { name: 'Account of Grace' });
    expect(itemIds(header)).toEqual([
      'header-item:app/logo',
      'header-item:search',
      'header-item:profile',
    ]);
    expect(within(header).getByRole('searchbox', { name: 'Search' })).toBeTruthy();
  }, 30_000);
});

describe('ConfiguredHeaderApp', () => {
  it('moves and turns off items with the config of the app', async () => {
    render(<ConfiguredHeaderApp />);

    const header = await screen.findByRole('banner', {}, { timeout: 20_000 });
    await within(header).findByRole('button', { name: 'Account of Grace' });
    // The search field is in the same place as the menu of the user, and before it.
    expect(itemIds(header)).toEqual(['header-item:search', 'header-item:profile']);
    const [search, profile] = [...header.querySelectorAll('[data-header-item]')];
    expect(search.parentElement).toBe(profile.parentElement);
  }, 30_000);
});
