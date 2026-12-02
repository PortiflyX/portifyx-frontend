import type { ReactNode } from 'react';
import { stagger } from '@/lib/ui';

export function PageHeader({ title, sub, badge, right }: { title: string; sub?: string; badge?: boolean; right?: ReactNode }) {
  return (
    <div className="rise mb-5 flex items-start justify-between gap-3" style={stagger(0)}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {sub && (
          <p className="text-sm text-muted">
            {sub}
            {badge && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">ข้อมูลตัวอย่าง</span>}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}
