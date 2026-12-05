import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ConfiguredDashboardApp from './ConfiguredDashboardApp';
import DashboardApp from './DashboardApp';

afterEach(cleanup);

const widgetTitles = () =>
  screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

describe('DashboardApp', () => {
  it('renders the widgets of all plugins on the dashboard', async () => {
    render(<DashboardApp />);

    await screen.findByText('Grace is on call.', {}, { timeout: 20_000 });
    expect(widgetTitles()).toEqual(['Welcome', 'Latest deployments', 'On call']);
    // The widget of the deployments plugin uses the utility API of its plugin.
    expect(screen.getByText('orders v42')).toBeTruthy();
    expect(screen.queryByText('search v8')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Page Grace' }));
    expect(await screen.findByText('Grace is on her way.')).toBeTruthy();
  }, 30_000);
});

describe('ConfiguredDashboardApp', () => {
  it('orders, renames and turns off widgets with the config of the app', async () => {
    render(<ConfiguredDashboardApp />);

    await screen.findByText('Grace is on call.', {}, { timeout: 20_000 });
    expect(widgetTitles()).toEqual(['Who to call', 'Latest deployments']);
  }, 30_000);
});
