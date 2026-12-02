'use client';

import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePortfolioStore } from '@/lib/store';
import { stagger } from '@/lib/ui';
import { PageHeader } from '@/components/ui/page-header';
import { Seg } from '@/components/ui/seg';

function Item({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-border px-5 py-4">
      <div><b className="text-sm">{title}</b><div className="text-[11px] text-muted">{sub}</div></div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const s = usePortfolioStore();
  return (
    <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
      <PageHeader title="ตั้งค่า" sub="ปรับ PortifyX ให้เหมาะกับคุณ" />
      <div className="max-w-[850px] space-y-4">
        <section className="card rise !p-0" style={stagger(1)}>
          <h2 className="px-5 py-4 text-[17px] font-semibold">การแสดงผล</h2>
          <Item title="สกุลเงินหลัก" sub="Default currency"><Seg options={[['THB', 'THB ฿'], ['USD', 'USD $']]} value={s.activeCurrency} onChange={s.setCurrency} /></Item>
          <Item title="ธีม" sub="Appearance"><Seg options={[['light', '☀ สว่าง'], ['dark', '☾ มืด']]} value={s.theme} onChange={s.setTheme} /></Item>
          <Item title="ภาษา" sub="Language (แปลข้อความเร็วๆ นี้)"><Seg options={[['th', 'ไทย'], ['en', 'English']]} value={s.language} onChange={s.setLanguage} /></Item>
          <Item title="ซ่อนยอดคงเหลือน้อย" sub="ซ่อนสินทรัพย์มูลค่าต่ำกว่า ฿100">
            <button role="switch" aria-checked={s.hideSmallBalances} aria-label="ซ่อนยอดคงเหลือน้อย" onClick={() => s.setHideSmallBalances(!s.hideSmallBalances)}
              className={`relative h-6 w-11 rounded-full transition-colors ${s.hideSmallBalances ? 'bg-primary' : 'bg-border'}`}>
              <span className={`absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] ${s.hideSmallBalances ? 'translate-x-5' : ''}`} />
            </button>
          </Item>
          <Item title="รูปแบบปี" sub="Date format"><Seg options={[['BE', 'พ.ศ.'], ['CE', 'ค.ศ.']]} value={s.dateFormat} onChange={s.setDateFormat} /></Item>
        </section>
        <section className="card rise !p-0" style={stagger(2)}>
          <h2 className="px-5 py-4 text-[17px] font-semibold text-down">ข้อมูลและความเป็นส่วนตัว</h2>
          <Item title="ลบข้อมูลทั้งหมด" sub="ลบการเชื่อมต่อและข้อมูลพอร์ตออกจาก PortifyX">
            <button className="btn border-down/40 text-down" disabled title="ยังไม่เปิดใช้งาน"><Trash2 className="h-4 w-4" /> ลบข้อมูล</button>
          </Item>
        </section>
      </div>
    </main>
  );
}
