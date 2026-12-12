import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AppHeadersApp from './AppHeadersApp';
import ConfiguredAppHeadersApp from './ConfiguredAppHeadersApp';

afterEach(cleanup);

/** The headers of the app in the order of the document, by their roles. */
const headerRoles = () =>
  Array.from(document.querySelectorAll('[role=note], [role=banner], [role=alert]')).map((header) =>
    header.getAttribute('role'),
  );

describe('AppHeadersApp', () => {
  it('renders the headers of all plugins above the navigation', async () => {
    render(<AppHeadersApp />);

    const banner = await screen.findByRole('banner', {}, { timeout: 20_000 });
    expect(within(banner).getByText('App headers app')).toBeTruthy();
    expect(headerRoles()).toEqual(['note', 'alert', 'banner']);

    const nav = screen.getByRole('navigation', { name: 'App navigation' });
    expect(banner.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(headerRoles()).toEqual(['note', 'banner']);
  }, 30_000);
});

describe('ConfiguredAppHeadersApp', () => {
  it('orders and turns off headers with the config of the app', async () => {
    render(<ConfiguredAppHeadersApp />);

    await screen.findByRole('banner', {}, { timeout: 20_000 });
    expect(headerRoles()).toEqual(['banner', 'alert']);
  }, 30_000);
});
