'use client';

import clsx from 'clsx';
import type { ReactNode } from 'react';

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('shim rounded-2xl', className)} aria-busy="true" aria-label="กำลังโหลด" />;
}

export function ErrorBox({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center gap-2 rounded-2xl border border-dashed border-down p-6 text-center text-down">
      <b className="text-sm">โหลดข้อมูลไม่สำเร็จ</b>
      <span className="text-xs">{error.message}</span>
      {onRetry && <button className="btn text-foreground" onClick={onRetry}>ลองใหม่</button>}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="p-9 text-center text-muted">
      <b className="block text-foreground">{title}</b>
      {hint && <span className="text-xs">{hint}</span>}
    </div>
  );
}

/** Renders skeleton -> error -> data for a React Query result. Keeps stale data visible while refetching. */
export function Async<T>({ q, skeleton, children }: {
  q: { data: T | undefined; error: Error | null; refetch: () => unknown };
  skeleton: ReactNode;
  children: (data: T) => ReactNode;
}) {
  if (q.data === undefined) return q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : <>{skeleton}</>;
  return <>{children(q.data)}</>;
}
