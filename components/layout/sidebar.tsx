'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, ShieldCheck } from 'lucide-react';
import { NAV } from '@/lib/nav';

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
      <div className="mb-9 px-3 text-2xl font-bold tracking-tight">Portify<span className="text-amber-500">X</span></div>

      <nav className="flex-1 space-y-1.5" aria-label="เมนูหลัก">
        {NAV.map(({ href, th, en, icon: Icon }) => {
          const on = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <Link
              key={href} href={href} aria-current={on ? 'page' : undefined}
              className={clsx('group flex items-center gap-3 rounded-xl border-l-[3px] px-3.5 py-2.5 text-sm transition duration-200',
                on ? 'border-primary bg-primary-soft font-semibold text-primary' : 'border-transparent hover:translate-x-1 hover:bg-surface-card')}
            >
              <Icon className="h-[18px] w-[18px] transition group-hover:scale-110 group-hover:-rotate-6" />
              <span className="leading-tight">{th}<small className="block text-[11px] font-normal text-muted">{en}</small></span>
            </Link>
          );
        })}
      </nav>

      <Link href="/exchanges" className="btn-primary"><Plus className="h-4 w-4" /> เชื่อมต่อ Exchange</Link>
      <div className="mt-4 flex items-start gap-2 px-1.5 text-xs font-semibold text-primary">
        <ShieldCheck className="mt-0.5 h-4 w-4" />
        <span>การเชื่อมต่อปลอดภัย<small className="block font-normal text-muted">Read-only access</small></span>
      </div>
    </aside>
  );
}
