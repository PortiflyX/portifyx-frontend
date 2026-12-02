'use client';

import { Plus, ShieldCheck } from 'lucide-react';
import { usePortfolio } from '@/lib/api';
import { byExchange } from '@/lib/portfolio';
import { stagger } from '@/lib/ui';
import { Async, Empty, Skeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/page-header';
import { ExchangeCard } from '@/components/portfolio/exchange-card';

export default function ExchangesPage() {
  const q = usePortfolio();
  return (
    <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
      <PageHeader title="Exchange ของฉัน" sub="จัดการการเชื่อมต่อแบบอ่านอย่างเดียว" badge={q.data?.mock}
        right={<button className="btn-primary !py-2 text-xs" disabled title="ยังไม่เปิดใช้งาน"><Plus className="h-4 w-4" /> เชื่อมต่อ Exchange</button>} />
      <Async q={q} skeleton={<div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>}>
        {({ value: p }) => {
          const list = byExchange(p.holdings);
          return list.length === 0 ? <Empty title="ยังไม่ได้เชื่อมต่อ Exchange" hint="กดปุ่ม เชื่อมต่อ Exchange เพื่อเริ่มต้น" /> : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {list.map((e, i) => <ExchangeCard key={e.name} i={i + 1} name={e.name} value={e.value} count={e.count} updatedAt={p.updated_at} />)}
            </div>
          );
        }}
      </Async>
      <div className="rise mt-4 flex items-center gap-3 rounded-xl border border-primary bg-primary-soft px-5 py-4 text-primary" style={stagger(6)}>
        <ShieldCheck className="h-6 w-6 shrink-0" />
        <div className="text-sm font-semibold">ปลอดภัยด้วยการเข้าถึงแบบอ่านอย่างเดียว
          <div className="text-xs font-normal text-muted">PortifyX ไม่สามารถซื้อขายหรือถอนสินทรัพย์ของคุณได้</div></div>
      </div>
    </main>
  );
}
