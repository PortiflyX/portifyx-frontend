'use client';
import { useEffect, useState } from 'react';
import { usePortfolio } from './api';
import { num } from './portfolio';
import { usePortfolioStore } from './store';

const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const MON_FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const pad = (n: number) => String(n).padStart(2, '0');

export function ago(iso?: string): string {
  if (!iso) return '—';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'เมื่อสักครู่';
  if (s < 3600) return `${Math.floor(s / 60)} นาทีที่แล้ว`;
  if (s < 86400) return `${Math.floor(s / 3600)} ชั่วโมงที่แล้ว`;
  return `${Math.floor(s / 86400)} วันที่แล้ว`;
}

/** All money/date formatting that depends on UI settings (currency, masking, BE/CE). Input amounts are THB. */
export function useFmt() {
  const { isBalanceMasked: masked, activeCurrency: currency, dateFormat } = usePortfolioStore();
  const p = usePortfolio().data?.value;
  const usd = p ? num(p.total_net_worth_usd) : 0;
  const fx = p && usd > 0 ? num(p.total_net_worth_thb) / usd : 36.3;
  const sym = currency === 'USD' ? '$' : '฿';
  const conv = (thb: number) => (currency === 'USD' ? thb / fx : thb);
  const yr = (d: Date) => d.getFullYear() + (dateFormat === 'BE' ? 543 : 0);

  const money = (thb: number, d = 0) =>
    masked ? `${sym}••••••` : sym + conv(thb).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sgn = (thb: number, d = 0) => (thb < 0 ? '−' : '+') + money(Math.abs(thb), d);
  const compact = (thb: number) => {
    if (masked) return `${sym}••••`;
    const v = conv(thb);
    return sym + (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : v.toFixed(0));
  };
  const date = (iso: string, withYear = true) => {
    const d = new Date(iso);
    return `${d.getDate()} ${MON[d.getMonth()]}${withYear ? ' ' + yr(d) : ''}`;
  };
  const time = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const long = (d: Date) => `วัน${DAYS[d.getDay()]}ที่ ${d.getDate()} ${MON_FULL[d.getMonth()]} ${yr(d)}`;
  return { money, sgn, compact, date, time, long, masked, currency, fx };
}

/** Today's date string, computed after mount to avoid SSR/client mismatch. */
export function useToday(): string {
  const { long } = useFmt();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  return now ? long(now) : '';
}

export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
