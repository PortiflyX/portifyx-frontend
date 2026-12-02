'use client';

import clsx from 'clsx';

export function Seg<T extends string | boolean>({ options, value, onChange, className }: {
  options: ReadonlyArray<readonly [T, string]>;
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={clsx('inline-flex rounded-lg bg-surface-card p-0.5', className)} role="group">
      {options.map(([v, label]) => (
        <button
          key={String(v)} type="button" onClick={() => onChange(v)} aria-pressed={v === value}
          className={clsx('rounded-md px-3 py-1 text-xs font-semibold transition',
            v === value ? 'bg-surface text-primary shadow-sm' : 'text-muted hover:text-foreground')}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
