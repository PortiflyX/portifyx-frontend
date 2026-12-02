'use client';

import { usePortfolio } from '@/lib/api';
import { useToday } from '@/lib/format';
import { num, topN } from '@/lib/portfolio';
import { stagger } from '@/lib/ui';
import { NetWorthCard } from '@/components/portfolio/net-worth-card';
import { StatCards } from '@/components/portfolio/stat-cards';
import { ValueChart } from '@/components/portfolio/value-chart';
import { AllocationCard } from '@/components/portfolio/allocation-card';
import { HoldingTable } from '@/components/portfolio/holding-table';
import { byExchange } from '@/lib/portfolio';
import { Async, Skeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/page-header';

const ASSET_COLORS = ['#f7931a', '#627eea', '#9945ff', '#8a97a3'];
const EX_COLORS = ['#4ade80', '#eab308', '#60a5fa', '#c084fc'];

export default function DashboardPage() {
  const q = usePortfolio();
  const today = useToday();

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-4 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="สวัสดีครับ, คุณนัท" sub="ภาพรวมพอร์ตของคุณวันนี้" badge={q.data?.mock}
        right={<span className="hidden text-[11px] text-muted sm:block">{today}</span>}
      />
      <Async q={q} skeleton={<><Skeleton className="h-[200px]" /><Skeleton className="h-28" /><Skeleton className="h-[320px]" /></>}>
        {({ value: p }) => {
          const assets = topN(p.allocations.map((a) => ({ label: a.asset, pct: num(a.percentage) })), 3);
          const exchanges = topN(byExchange(p.holdings).map((e) => ({ label: e.name, pct: e.pct })), 3);
          return (
            <>
              <div className="rise" style={stagger(1)}><NetWorthCard portfolio={p} isFetching={q.isFetching} onRefresh={() => q.refetch()} /></div>
              <StatCards portfolio={p} />
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[2fr_1fr_1fr]">
                <ValueChart i={7} />
                <AllocationCard i={8} title="สัดส่วนตามเหรียญ" sub="Allocation by asset" items={assets} colors={ASSET_COLORS}
                  note={(t) => `${t.label} คิดเป็น ${Math.round(t.pct)}% ของพอร์ตคุณ`} />
                <AllocationCard i={9} title="สัดส่วนตาม Exchange" sub="Allocation by exchange" items={exchanges} colors={EX_COLORS}
                  note={(t) => `สินทรัพย์ ${Math.round(t.pct)}% อยู่ที่ ${t.label}`} />
              </div>
              <HoldingTable holdings={p.holdings} i={10} />
            </>
          );
        }}
      </Async>
    </main>
  );
}
