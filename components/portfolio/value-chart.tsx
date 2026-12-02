'use client';

import clsx from 'clsx';
import { useState } from 'react';
import { HistoryPoint, Range, RANGES, usePortfolio, usePortfolioHistory } from '@/lib/api';
import { useFmt } from '@/lib/format';
import { num } from '@/lib/portfolio';
import { stagger } from '@/lib/ui';
import { Async, Empty, Skeleton } from '@/components/ui/states';
import { Seg } from '@/components/ui/seg';

const W = 720, H = 170;

function Line({ points }: { points: HistoryPoint[] }) {
  const { money, date } = useFmt();
  const [hover, setHover] = useState<number | null>(null);
  const n = points.length;
  const vs = points.map((p) => num(p.value_thb));
  const lo = Math.min(...vs), hi = Math.max(...vs);
  const xy = vs.map((v, i) => [(i / (n - 1)) * W, H - 12 - ((v - lo) / (hi - lo || 1)) * (H - 40)] as const);
  const d = 'M' + xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L');
  const cur = xy[hover ?? n - 1];
  return (
    <div className="relative mt-2"
      onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.min(n - 1, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * (n - 1))))); }}
      onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H + 8}`} width="100%" role="img" aria-label="กราฟมูลค่าพอร์ต">
        <defs>
          <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgb(var(--primary))" stopOpacity=".28" /><stop offset="1" stopColor="rgb(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[30, 80, 130].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="rgb(var(--border))" strokeDasharray="4 4" />)}
        <g key={n + points[0].timestamp}>
          <path className="area" d={`${d} L${W},${H} L0,${H}Z`} fill="url(#ga)" />
          <path className="ln" d={d} pathLength={1} fill="none" stroke="rgb(var(--primary))" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {hover !== null && <line x1={cur[0]} x2={cur[0]} y1="0" y2={H} stroke="rgb(var(--primary))" strokeOpacity=".4" />}
        <circle cx={cur[0]} cy={cur[1]} r="5" fill="rgb(var(--primary))" stroke="rgb(var(--surface))" strokeWidth="2" />
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-lg bg-foreground px-2.5 py-0.5 text-xs font-semibold text-background" style={{ left: `${(cur[0] / W) * 100}%` }}>
          {money(vs[hover])}
        </div>
      )}
      <div className="flex justify-between text-[11px] text-muted">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f}>{date(points[Math.round(f * (n - 1))].timestamp, false)}</span>)}
      </div>
    </div>
  );
}

export function ValueChart({ i }: { i: number }) {
  const [range, setRange] = useState<Range>('1M');
  const hist = usePortfolioHistory(range);
  const p = usePortfolio().data?.value;
  const { compact } = useFmt();
  const pct = num(p?.total_pnl_percent);
  return (
    <div className="card rise" style={stagger(i)}>
      <div className="flex items-center justify-between">
        <div><b className="text-[17px]">มูลค่าพอร์ต</b><div className="text-[11px] text-muted">Portfolio value</div></div>
        {p && (
          <div className="text-right">
            <b className="text-xl">{compact(num(p.total_net_worth_thb))}</b>
            {p.total_pnl_percent !== undefined && <span className={clsx('ml-1.5 text-xs', pct < 0 ? 'text-down' : 'text-up')}>{pct < 0 ? '▼' : '▲'} {Math.abs(pct)}%</span>}
          </div>
        )}
      </div>
      <div className="mt-3 flex justify-end"><Seg options={RANGES.map((r) => [r, r] as const)} value={range} onChange={setRange} /></div>
      <div className={clsx('transition-opacity', hist.isPlaceholderData && 'opacity-50')}>
        <Async q={hist} skeleton={<Skeleton className="mt-2 h-[200px]" />}>
          {(h) => h.value.length > 1 ? <Line points={h.value} /> : <Empty title="ยังไม่มีข้อมูลสำหรับช่วงเวลานี้" />}
        </Async>
      </div>
    </div>
  );
}
