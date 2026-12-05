import { useState } from 'react';

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function fahrenheitToCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

function format(value: number): string {
  return String(Math.round(value * 10) / 10);
}

interface TemperatureConverterProps {
  initialCelsius?: number;
}

export default function TemperatureConverter({ initialCelsius = 20 }: TemperatureConverterProps) {
  const [celsius, setCelsius] = useState(format(initialCelsius));
  const [fahrenheit, setFahrenheit] = useState(format(celsiusToFahrenheit(initialCelsius)));

  const onCelsiusChange = (value: string) => {
    setCelsius(value);
    if (value.trim() !== '' && !Number.isNaN(Number(value))) {
      setFahrenheit(format(celsiusToFahrenheit(Number(value))));
    }
  };

  const onFahrenheitChange = (value: string) => {
    setFahrenheit(value);
    if (value.trim() !== '' && !Number.isNaN(Number(value))) {
      setCelsius(format(fahrenheitToCelsius(Number(value))));
    }
  };

  const inputClass =
    'w-24 rounded border border-slate-300 bg-white px-2 py-1 font-mono dark:border-slate-700 dark:bg-slate-900';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2">
        <input
          className={inputClass}
          inputMode="decimal"
          value={celsius}
          onChange={(event) => onCelsiusChange(event.target.value)}
        />
        °C
      </label>
      <span aria-hidden="true">=</span>
      <label className="flex items-center gap-2">
        <input
          className={inputClass}
          inputMode="decimal"
          value={fahrenheit}
          onChange={(event) => onFahrenheitChange(event.target.value)}
        />
        °F
      </label>
    </div>
  );
}
