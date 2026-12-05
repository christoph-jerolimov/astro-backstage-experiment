import { useState } from 'react';

interface CounterProps {
  initialCount?: number;
  step?: number;
}

export default function Counter({ initialCount = 0, step = 1 }: CounterProps) {
  const [count, setCount] = useState(initialCount);

  const buttonClass =
    'h-10 w-10 rounded-full bg-indigo-600 text-xl font-bold text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400';

  return (
    <div className="flex items-center gap-4">
      <button type="button" className={buttonClass} onClick={() => setCount(count - step)}>
        −
      </button>
      <output className="w-12 text-center font-mono text-2xl">{count}</output>
      <button type="button" className={buttonClass} onClick={() => setCount(count + step)}>
        +
      </button>
      <button
        type="button"
        className="text-sm text-slate-500 underline hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        onClick={() => setCount(initialCount)}
      >
        Reset
      </button>
    </div>
  );
}
