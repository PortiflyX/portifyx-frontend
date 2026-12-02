'use client';

import clsx from 'clsx';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useSyncExchange } from '@/lib/api';
import { ago, useFmt } from '@/lib/format';
import { exStyle } from '@/lib/portfolio';
import { stagger } from '@/lib/ui';
import { CountUp } from '@/components/ui/count-up';

export function ExchangeCard({ i, name, value, count, updatedAt }: { i: number; name: string; value: number; count: number; updatedAt?: string }) {
  const { money } = useFmt();
  const sync = useSyncExchange();
  const [syncedNow, setSyncedNow] = useState(false);
  const [letter, color] = exStyle(name);
  const status = sync.isPending ? 'กำลังซิงค์' : sync.isError ? 'ซิงค์ไม่สำเร็จ' : 'เชื่อมต่อแล้ว';
  const badge = sync.isPending ? 'bg-amber-100 text-amber-700' : sync.isError ? 'bg-down/10 text-down' : 'bg-up/15 text-up';

  return (
    <div className="card lift rise hover:border-primary" style={stagger(i)}>
      <span className={clsx('float-right inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px]', badge)}>
        <i className={clsx('h-1.5 w-1.5 rounded-full bg-current', sync.isPending && 'animate-pulse')} /> {status}
      </span>
      <span className="grid h-[42px] w-[42px] place-items-center rounded-xl text-sm font-bold text-white" style={{ background: color }}>{letter}</span>
      <div className="mt-3 text-xl font-bold">{name}</div>
      <div className="text-[11px] text-muted">Read-only API</div>
      <div className="mt-3.5 text-[11px] text-muted">มูลค่าสินทรัพย์</div>
      <div className="tabular mb-3.5 text-[26px] font-bold"><CountUp value={value} format={(n) => money(n)} /></div>
      <div className="mb-3.5 flex justify-between border-t border-border pt-3 text-xs text-muted">
        <span>{count} สินทรัพย์</span><span>ซิงค์ {syncedNow ? 'เมื่อสักครู่' : ago(updatedAt)}</span>
      </div>
      {sync.isError && <p className="mb-2 text-xs text-down">{sync.error.message}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={sync.isPending} onClick={() => sync.mutate(name, { onSuccess: () => setSyncedNow(true) })}>
          <RefreshCw className={clsx('h-3.5 w-3.5', sync.isPending && 'animate-spin')} /> ซิงค์ใหม่
        </button>
        <button className="btn text-down" disabled title="ยังไม่เปิดใช้งาน">ยกเลิกเชื่อมต่อ</button>
      </div>
    </div>
  );
}
