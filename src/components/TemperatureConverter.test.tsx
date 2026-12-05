import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import TemperatureConverter, {
  celsiusToFahrenheit,
  fahrenheitToCelsius,
} from './TemperatureConverter';

afterEach(cleanup);

const celsiusInput = () => screen.getByLabelText<HTMLInputElement>('°C');
const fahrenheitInput = () => screen.getByLabelText<HTMLInputElement>('°F');

describe('conversion functions', () => {
  it('converts celsius to fahrenheit', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
    expect(celsiusToFahrenheit(100)).toBe(212);
  });

  it('converts fahrenheit to celsius', () => {
    expect(fahrenheitToCelsius(32)).toBe(0);
    expect(fahrenheitToCelsius(-40)).toBe(-40);
  });
});

describe('TemperatureConverter', () => {
  it('shows the initial temperature in both units', () => {
    render(<TemperatureConverter initialCelsius={100} />);
    expect(celsiusInput().value).toBe('100');
    expect(fahrenheitInput().value).toBe('212');
  });

  it('updates fahrenheit when celsius changes', () => {
    render(<TemperatureConverter />);
    fireEvent.change(celsiusInput(), { target: { value: '37' } });
    expect(fahrenheitInput().value).toBe('98.6');
  });

  it('updates celsius when fahrenheit changes', () => {
    render(<TemperatureConverter />);
    fireEvent.change(fahrenheitInput(), { target: { value: '50' } });
    expect(celsiusInput().value).toBe('10');
  });

  it('keeps the other value while the input is not a number', () => {
    render(<TemperatureConverter initialCelsius={20} />);
    fireEvent.change(celsiusInput(), { target: { value: 'abc' } });
    expect(celsiusInput().value).toBe('abc');
    expect(fahrenheitInput().value).toBe('68');
  });
});
