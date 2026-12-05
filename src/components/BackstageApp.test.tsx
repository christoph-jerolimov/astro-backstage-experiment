import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import BackstageApp from './BackstageApp';

afterEach(cleanup);

describe('BackstageApp', () => {
  it('shows a placeholder until the app is loaded', () => {
    render(<BackstageApp title="Test app" />);
    expect(screen.getByText('Loading Test app…')).toBeDefined();
  });

  it('renders the home page of the app', async () => {
    render(<BackstageApp title="Test app" />);
    expect(await screen.findByText('Welcome to Test app!', {}, { timeout: 20_000 })).toBeDefined();
  }, 30_000);

  it('starts at the initial path', async () => {
    render(<BackstageApp title="Test app" initialPath="/components" />);
    expect(await screen.findByText('orders-api', {}, { timeout: 20_000 })).toBeDefined();
  }, 30_000);

  it('runs two independent apps next to each other', async () => {
    render(
      <>
        <section aria-label="first">
          <BackstageApp title="First app" />
        </section>
        <section aria-label="second">
          <BackstageApp title="Second app" />
        </section>
      </>,
    );
    const first = within(screen.getByRole('region', { name: 'first' }));
    const second = within(screen.getByRole('region', { name: 'second' }));
    await first.findByText('Welcome to First app!', {}, { timeout: 20_000 });
    await second.findByText('Welcome to Second app!', {}, { timeout: 20_000 });

    fireEvent.click(first.getByRole('link', { name: 'Browse components' }));

    expect(await first.findByText('orders-api')).toBeDefined();
    expect(second.getByText('Welcome to Second app!')).toBeDefined();
    expect(second.queryByText('orders-api')).toBeNull();
    expect(window.location.pathname).toBe('/');
  }, 30_000);
});
