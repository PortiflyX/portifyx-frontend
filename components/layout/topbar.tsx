'use client';

import { Bell, Eye, EyeOff, Moon, Search, Sun } from 'lucide-react';
import { usePortfolioStore } from '@/lib/store';
import { Seg } from '@/components/ui/seg';

export function Topbar() {
  const s = usePortfolioStore();
  const iconBtn = 'relative rounded-lg p-2 text-muted transition hover:rotate-12 hover:scale-110 hover:text-foreground';
  return (
    <header className="sticky top-0 z-20 flex h-[70px] items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur-md sm:px-8">
      <span className="text-xl font-bold lg:hidden">Portify<span className="text-amber-500">X</span></span>
      <div className="relative hidden w-72 sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input className="input w-full pl-9 focus:w-80" placeholder="ค้นหาสินทรัพย์..." aria-label="ค้นหา" />
      </div>
      <div className="flex-1" />
      <Seg options={[['THB', 'THB'], ['USD', 'USD']]} value={s.activeCurrency} onChange={s.setCurrency} />
      <button className={iconBtn} onClick={s.toggleBalanceMasking} aria-label={s.isBalanceMasked ? 'แสดงยอด' : 'ซ่อนยอด'}>
        {s.isBalanceMasked ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
      </button>
      <button className={iconBtn} onClick={() => s.setTheme(s.theme === 'dark' ? 'light' : 'dark')} aria-label="สลับธีม">
        {s.theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
      </button>
      <button className={iconBtn} aria-label="แจ้งเตือน">
        <Bell className="h-[18px] w-[18px]" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 animate-ping rounded-full bg-red-500" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
      </button>
      <div className="flex items-center gap-2.5 border-l border-border pl-4">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-soft font-bold text-primary">u</span>
        <div className="hidden text-sm leading-tight sm:block">คุณนัท<small className="block text-[11px] text-muted">nat@email.com</small></div>
      </div>
    </header>
  );
}
