'use client';

import { RefreshCw } from 'lucide-react';
import { PortfolioData } from '@/lib/api';
import { ago, useFmt } from '@/lib/format';
import { num } from '@/lib/portfolio';
import { CountUp } from '@/components/ui/count-up';

interface NetWorthCardProps { portfolio: PortfolioData; isFetching: boolean; onRefresh: () => void }

export function NetWorthCard({ portfolio, isFetching, onRefresh }: NetWorthCardProps) {
  const { money, sgn, masked, currency } = useFmt();
  const thb = num(portfolio.total_net_worth_thb);
  const usd = num(portfolio.total_net_worth_usd);
  const ch = num(portfolio.change_24h_thb);
  const pct = num(portfolio.change_24h_percent);
  const other = currency === 'THB'
    ? `$${usd.toLocaleString('en-US', { maximumFractionDigits: 2 })} USD`
    : `฿${thb.toLocaleString('en-US', { maximumFractionDigits: 2 })} THB`;

  return (
    <div className="hero-bg relative overflow-hidden rounded-[18px] p-6 text-white sm:px-7">
      <i className="orb pointer-events-none absolute -right-14 -top-28 h-72 w-72 rounded-full bg-white/10" />
      <i className="orb pointer-events-none absolute bottom-[-150px] right-48 h-56 w-56 rounded-full bg-white/10 [animation-delay:-3s]" />
      <div className="relative">
        <div className="text-sm">มูลค่าพอร์ตทั้งหมด<div className="text-[11px] opacity-80">Total net worth</div></div>
        <div className="tabular my-1.5 text-4xl font-bold sm:text-5xl">
          <CountUp value={thb} format={(n) => money(n, 2)} ms={1600} />
        </div>
        <div className="text-sm">
          {masked ? '••••' : other}
          <span className="ml-2.5 rounded-full bg-white/20 px-3 py-0.5 text-xs">
            {ch < 0 ? '▼' : '▲'} {sgn(ch, 2)} ({pct > 0 ? '+' : ''}{pct}%) 24 ชม.
          </span>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-3.5 text-xs">
          <span>อัปเดตล่าสุด {ago(portfolio.updated_at)}</span>
          <button onClick={onRefresh} className="flex items-center gap-1.5 hover:underline">
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} /> ซิงค์ข้อมูล
          </button>
        </div>
      </div>
    </div>
  );
}
