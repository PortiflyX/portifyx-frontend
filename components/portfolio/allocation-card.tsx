'use client';

import { stagger } from '@/lib/ui';
import { Donut } from './donut';

export interface AllocItem { label: string; pct: number }

export function AllocationCard({ i, title, sub, items, colors, note }: {
  i: number; title: string; sub: string; items: AllocItem[]; colors: string[]; note: (top: AllocItem) => string;
}) {
  const top = items[0];
  return (
    <div className="card lift rise" style={stagger(i)}>
      <b className="text-[17px]">{title}</b>
      <div className="mb-3.5 text-[11px] text-muted">{sub}</div>
      {top ? (
        <>
          <div className="flex items-center gap-4">
            <Donut parts={items.map((x) => x.pct)} colors={colors} big={`${Math.round(top.pct)}%`} sub={top.label} />
            <ul className="flex-1 text-xs">
              {items.map((x, k) => (
                <li key={x.label} className="my-2 flex items-center gap-2">
                  <i className="h-2 w-2 rounded-full" style={{ background: colors[k % colors.length] }} />
                  {x.label}<b className="ml-auto font-medium">{x.pct.toFixed(1)}%</b>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3.5 rounded-lg bg-background px-3 py-2 text-[11px] text-muted">{note(top)}</div>
        </>
      ) : <p className="py-8 text-center text-xs text-muted">ยังไม่มีข้อมูล</p>}
    </div>
  );
}
