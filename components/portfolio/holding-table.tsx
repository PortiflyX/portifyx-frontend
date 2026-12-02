'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Holding } from '@/lib/api';
import { useFmt } from '@/lib/format';
import { aggregateAssets, byExchange, coinColor } from '@/lib/portfolio';
import { usePortfolioStore } from '@/lib/store';
import { stagger } from '@/lib/ui';
import { Empty } from '@/components/ui/states';

export function HoldingTable({ holdings, full = false, i = 0 }: { holdings: Holding[]; full?: boolean; i?: number }) {
  const { money, sgn, currency, fx } = useFmt();
  const { hideSmallBalances, activeExchangeFilter, setExchangeFilter } = usePortfolioStore();
  const exchanges = ['All', ...byExchange(holdings).map((e) => e.name)];
  const rows = aggregateAssets(holdings, full ? activeExchangeFilter : 'All').filter((r) => !hideSmallBalances || r.value > 100);

  return (
    <div className="card rise overflow-hidden !p-0" style={stagger(i)}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div><b className="text-[17px]">สินทรัพย์ของฉัน</b><div className="text-[11px] text-muted">My holdings · {rows.length} สินทรัพย์</div></div>
        {full ? (
          <div className="flex flex-wrap gap-2">
            {exchanges.map((e) => (
              <button key={e} onClick={() => setExchangeFilter(e)} className={clsx('chip', activeExchangeFilter === e && 'chip-on')}>{e === 'All' ? 'ทั้งหมด' : e}</button>
            ))}
          </div>
        ) : <Link href="/assets" className="text-xs font-semibold text-primary hover:underline">ดูทั้งหมด →</Link>}
      </div>
      {rows.length === 0 ? <Empty title="ยังไม่มีสินทรัพย์" hint="เชื่อมต่อ Exchange เพื่อดูพอร์ตของคุณ" /> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-background text-[11px] font-normal text-muted">
                {['สินทรัพย์', 'จำนวน', 'มูลค่า', 'สัดส่วน', 'กำไร/ขาดทุน', ''].map((h) => <th key={h} className="px-5 py-2.5 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={r.asset} className="rise group border-t border-border transition-colors hover:bg-background" style={stagger(i + 2 + k)}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-full text-[13px] font-bold text-white transition group-hover:-rotate-6 group-hover:scale-110" style={{ background: coinColor(r.asset) }}>{r.asset[0]}</span>
                      <div><b>{r.asset}</b><div className="text-[11px] text-muted">{r.name}</div></div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">{r.amount.toLocaleString('en-US', { maximumFractionDigits: 8 })} <span className="text-[11px] text-muted">{r.asset}</span></td>
                  <td className="px-5 py-3.5">
                    <b>{money(r.value)}</b>
                    <div className="text-[11px] text-muted">{currency === 'USD' ? `฿${Math.round(r.value).toLocaleString()}` : `$${Math.round(r.value / fx).toLocaleString()}`}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <b>{r.share.toFixed(1)}%</b>
                    <div className="mt-1 h-1 w-[70px] overflow-hidden rounded bg-surface-card">
                      <i className="bar-grow block h-full rounded bg-primary" style={{ width: `${r.share}%`, '--d': `${0.4 + k * 0.08}s` } as React.CSSProperties} />
                    </div>
                  </td>
                  <td className={clsx('px-5 py-3.5', (r.pnl ?? 0) < 0 ? 'text-down' : 'text-up')}>
                    {r.pnl === null ? <span className="text-muted">—</span> : (
                      <><b>{sgn(r.pnl)}</b><div className="text-[11px]">{r.pnl < 0 ? '▼' : '▲'} {r.pnlPct !== null ? `${r.pnlPct > 0 ? '+' : ''}${r.pnlPct.toFixed(1)}%` : ''}</div></>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-muted"><ChevronRight className="h-4 w-4 transition group-hover:translate-x-1 group-hover:text-primary" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
