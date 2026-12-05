import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import GreeterApp from './GreeterApp';

afterEach(cleanup);

describe('GreeterApp', () => {
  it('renders the page of the plugin and navigates in memory', async () => {
    render(<GreeterApp />);

    expect((await screen.findByRole('status')).textContent).toBe('Hello, stranger!');

    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada' } });
    expect(screen.getByRole('status').textContent).toBe('Hello, Ada!');

    fireEvent.click(screen.getByRole('link', { name: 'About' }));
    expect(await screen.findByText(/This page is rendered by the app at/)).toBeTruthy();
    expect(window.location.pathname).toBe('/');
  });
});
