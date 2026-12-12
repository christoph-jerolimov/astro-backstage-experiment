import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ConfiguredSidebarTreeApp from './ConfiguredSidebarTreeApp';
import SidebarTreeApp from './SidebarTreeApp';

afterEach(cleanup);

/** The items of a list of the sidebar, without the items of the lists inside of them. */
const items = (list: HTMLElement) =>
  [...list.children].map((item) => item.firstElementChild?.textContent);

describe('SidebarTreeApp', () => {
  it('renders the items of all plugins as one tree', async () => {
    render(<SidebarTreeApp />);

    await screen.findByText('The shop has 3 services.', {}, { timeout: 20_000 });
    const sidebar = screen.getByRole('navigation', { name: 'Sidebar' });
    expect(items(within(sidebar).getAllByRole('list')[0])).toEqual(['Shop', 'Help']);
    expect(items(within(sidebar).getByRole('list', { name: 'Shop' }))).toEqual([
      'Overview',
      'Orders',
      'Deployments',
    ]);
    expect(items(within(sidebar).getByRole('list', { name: 'Deployments' }))).toEqual([
      'Production',
      'Staging',
    ]);
    expect(items(within(sidebar).getByRole('list', { name: 'Help' }))).toEqual([
      'Handbook',
      'Contact',
    ]);

    const link = (name: string) => within(sidebar).getByRole('link', { name });
    expect(link('Overview').getAttribute('aria-current')).toBe('page');
    fireEvent.click(link('Staging'));
    expect(await screen.findByText('orders v43 is in staging.')).toBeTruthy();
    expect(link('Staging').getAttribute('aria-current')).toBe('page');
    expect(link('Deployments').getAttribute('aria-current')).toBeNull();
  }, 30_000);
});

describe('ConfiguredSidebarTreeApp', () => {
  it('moves an item with its children and turns off a group with the config of the app', async () => {
    render(<ConfiguredSidebarTreeApp />);

    await screen.findByText('The shop has 3 services.', {}, { timeout: 20_000 });
    const sidebar = screen.getByRole('navigation', { name: 'Sidebar' });
    expect(items(within(sidebar).getAllByRole('list')[0])).toEqual(['Releases', 'Shop']);
    expect(items(within(sidebar).getByRole('list', { name: 'Shop' }))).toEqual([
      'Overview',
      'Orders',
    ]);
    expect(items(within(sidebar).getByRole('list', { name: 'Releases' }))).toEqual([
      'Production',
      'Staging',
    ]);
    expect(within(sidebar).queryByText('Handbook')).toBeNull();
  }, 30_000);
});
