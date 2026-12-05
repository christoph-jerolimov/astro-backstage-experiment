import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Counter from './Counter';

afterEach(cleanup);

describe('Counter', () => {
  it('starts at zero by default', () => {
    render(<Counter />);
    expect(screen.getByRole('status').textContent).toBe('0');
  });

  it('starts at the initial count', () => {
    render(<Counter initialCount={5} />);
    expect(screen.getByRole('status').textContent).toBe('5');
  });

  it('increments and decrements by the step', () => {
    render(<Counter initialCount={10} step={5} />);

    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: '+' }));
    expect(screen.getByRole('status').textContent).toBe('20');

    fireEvent.click(screen.getByRole('button', { name: '−' }));
    expect(screen.getByRole('status').textContent).toBe('15');
  });

  it('resets to the initial count', () => {
    render(<Counter initialCount={3} />);

    fireEvent.click(screen.getByRole('button', { name: '+' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('status').textContent).toBe('3');
  });
});
