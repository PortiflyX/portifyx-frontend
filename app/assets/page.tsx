'use client';

import { usePortfolio } from '@/lib/api';
import { Async, Skeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/page-header';
import { HoldingTable } from '@/components/portfolio/holding-table';

export default function AssetsPage() {
  const q = usePortfolio();
  return (
    <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
      <PageHeader title="สินทรัพย์" sub="สินทรัพย์ทั้งหมดจากทุก Exchange" badge={q.data?.mock} />
      <Async q={q} skeleton={<Skeleton className="h-[360px]" />}>
        {({ value: p }) => <HoldingTable holdings={p.holdings} full i={1} />}
      </Async>
    </main>
  );
}
