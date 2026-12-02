'use client';

import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV } from '@/lib/nav';

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="เมนูหลัก" className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 px-3 py-2 backdrop-blur-md lg:hidden">
      <div className="flex items-center justify-around">
        {NAV.map(({ href, th, icon: Icon }) => {
          const on = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={on ? 'page' : undefined}
              className={clsx('flex flex-col items-center gap-1 rounded-lg px-3 py-1 text-[10px] font-medium transition-colors', on ? 'text-primary' : 'text-muted hover:text-foreground')}>
              <Icon className="h-5 w-5" />
              <span>{th}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
