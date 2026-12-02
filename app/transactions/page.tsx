'use client';

import clsx from 'clsx';
import { Download, Search } from 'lucide-react';
import { useState } from 'react';
import { Transaction, TxSide, useTransactions } from '@/lib/api';
import { useDebounced, useFmt } from '@/lib/format';
import { coinColor, num } from '@/lib/portfolio';
import { stagger } from '@/lib/ui';
import { Async, Empty, Skeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/page-header';

const FILTERS: [TxSide | '', string][] = [['', 'ทั้งหมด'], ['buy', 'ซื้อ'], ['sell', 'ขาย'], ['deposit', 'ฝาก'], ['withdraw', 'ถอน']];
const LABEL: Record<TxSide, string> = { buy: 'ซื้อ', sell: 'ขาย', deposit: 'ฝาก', withdraw: 'ถอน' };
const TONE: Record<TxSide, string> = { buy: 'bg-up/15 text-up', deposit: 'bg-up/15 text-up', sell: 'bg-down/10 text-down', withdraw: 'bg-down/10 text-down' };
const sign = (s: TxSide) => (s === 'buy' || s === 'deposit' ? 1 : -1);

function exportCsv(rows: Transaction[]) {
  const head = 'id,asset,side,exchange,executed_at,amount,value_thb';
  const body = rows.map((t) => [t.id, t.asset, t.side, t.exchange, t.executed_at, t.amount, t.value_thb].join(','));
  const url = URL.createObjectURL(new Blob([[head, ...body].join('\n')], { type: 'text/csv;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: 'transactions.csv' }).click();
  URL.revokeObjectURL(url);
}

export default function TransactionsPage() {
  const { money, date, time } = useFmt();
  const [side, setSide] = useState<TxSide | ''>('');
  const [search, setSearch] = useState('');
  const q = useTransactions(side, useDebounced(search));

  return (
    <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
      <PageHeader title="ธุรกรรม" sub="รายการจากทุก Exchange ในที่เดียว" badge={q.data?.mock}
        right={<button className="btn" disabled={!q.data?.value.length} onClick={() => q.data && exportCsv(q.data.value)}><Download className="h-4 w-4" /> Export CSV</button>} />
      <div className="card rise overflow-hidden !p-0" style={stagger(1)}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className="input w-full pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหาเหรียญหรือ Exchange..." />
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map(([v, l]) => <button key={v} onClick={() => setSide(v)} className={clsx('chip', side === v && 'chip-on')}>{l}</button>)}
          </div>
        </div>
        <div className={clsx('transition-opacity', q.isPlaceholderData && 'opacity-50')}>
          <Async q={q} skeleton={<Skeleton className="m-5 h-60" />}>
            {({ value: items }) => items.length === 0 ? <Empty title="ไม่พบรายการ" hint="ลองเปลี่ยนคำค้นหรือตัวกรอง" /> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead><tr className="bg-background text-[11px] text-muted">
                    {['สินทรัพย์', 'ประเภท', 'Exchange', 'วันที่', 'จำนวน', 'มูลค่า'].map((h) => <th key={h} className="px-5 py-2.5 font-normal">{h}</th>)}
                  </tr></thead>
                  <tbody key={side + search}>
                    {items.map((t, k) => (
                      <tr key={t.id} className="slide group border-t border-border transition-colors hover:bg-background" style={stagger(k)}>
                        <td className="px-5 py-3.5"><div className="flex items-center gap-3">
                          <span className="grid h-8 w-8 place-items-center rounded-full text-[13px] font-bold text-white transition group-hover:-rotate-6 group-hover:scale-110" style={{ background: coinColor(t.asset) }}>{t.asset[0]}</span><b>{t.asset}</b>
                        </div></td>
                        <td className="px-5 py-3.5"><span className={clsx('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', TONE[t.side])}>{LABEL[t.side]}</span></td>
                        <td className="px-5 py-3.5">{t.exchange}</td>
                        <td className="px-5 py-3.5 text-muted">{date(t.executed_at)}, {time(t.executed_at)}</td>
                        <td className={clsx('px-5 py-3.5', sign(t.side) > 0 ? 'text-up' : 'text-down')}>{sign(t.side) > 0 ? '+' : '−'}{num(t.amount)} {t.asset}</td>
                        <td className="px-5 py-3.5"><b>{money(num(t.value_thb))}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Async>
        </div>
      </div>
    </main>
  );
}
