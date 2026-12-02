'use client';

import { ArrowUpRight, Bitcoin, CircleDollarSign, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import { PortfolioData } from '@/lib/api';
import { useFmt } from '@/lib/format';
import { byExchange, num } from '@/lib/portfolio';
import { stagger } from '@/lib/ui';
import { CountUp } from '@/components/ui/count-up';

function Stat({ i, icon, tone, title, sub, value, note, noteClass }: {
  i: number; icon: ReactNode; tone: string; title: string; sub: string; value: ReactNode; note: string; noteClass: string;
}) {
  return (
    <div className="card lift rise group flex gap-3.5" style={stagger(i)}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition group-hover:scale-110 group-hover:-rotate-6 ${tone}`}>{icon}</span>
      <div className="min-w-0">
        <b className="text-sm">{title}</b>
        <div className="text-[11px] text-muted">{sub}</div>
        <div className={`tabular text-xl font-bold ${noteClass}`}>{value}</div>
        <div className={`text-[11px] ${noteClass || 'text-muted'}`}>{note}</div>
      </div>
    </div>
  );
}

export function StatCards({ portfolio }: { portfolio: PortfolioData }) {
  const { money, sgn } = useFmt();
  const exchanges = byExchange(portfolio.holdings);
  const hasPnl = portfolio.total_pnl_thb !== undefined;
  const pnl = num(portfolio.total_pnl_thb), pnlPct = num(portfolio.total_pnl_percent);
  const ch = num(portfolio.change_24h_thb), chPct = num(portfolio.change_24h_percent);
  const cls = (n: number) => (n < 0 ? 'text-down' : 'text-up');
  const arrow = (n: number) => (n < 0 ? '▼' : '▲');
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat i={3} icon={<ArrowUpRight className="h-5 w-5" />} tone="bg-up/15 text-up" title="กำไร/ขาดทุนทั้งหมด" sub="Total profit / loss"
        value={hasPnl ? <CountUp value={pnl} format={(n) => sgn(n, 2)} /> : '—'}
        note={hasPnl ? `${arrow(pnl)} ${pnlPct > 0 ? '+' : ''}${pnlPct}%` : 'รอข้อมูลจาก backend'} noteClass={hasPnl ? cls(pnl) : ''} />
      <Stat i={4} icon={<CircleDollarSign className="h-5 w-5" />} tone="bg-blue-500/15 text-blue-500" title="เงินต้นทั้งหมด" sub="Cost basis"
        value={portfolio.total_cost_basis_thb !== undefined ? <CountUp value={num(portfolio.total_cost_basis_thb)} format={(n) => money(n, 2)} /> : '—'}
        note={`จาก ${exchanges.length} Exchange`} noteClass="" />
      <Stat i={5} icon={<Bitcoin className="h-5 w-5" />} tone="bg-purple-500/15 text-purple-500" title="Exchange ที่เชื่อมต่อ" sub="Connected exchanges"
        value={`${exchanges.length} แห่ง`} note={exchanges.map((e) => e.name).join(' · ')} noteClass="" />
      <Stat i={6} icon={<Clock className="h-5 w-5" />} tone="bg-amber-500/15 text-amber-600" title="ผลตอบแทนวันนี้" sub="Today's return"
        value={<CountUp value={ch} format={(n) => sgn(n, 2)} />} note={`${arrow(ch)} ${chPct > 0 ? '+' : ''}${chPct}%`} noteClass={cls(ch)} />
    </div>
  );
}
