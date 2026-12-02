import { ArrowLeftRight, History, House, Settings, Wallet } from 'lucide-react';

export const NAV = [
  { href: '/', th: 'หน้าหลัก', en: 'Overview', icon: House },
  { href: '/assets', th: 'สินทรัพย์', en: 'Assets', icon: Wallet },
  { href: '/transactions', th: 'ธุรกรรม', en: 'Transactions', icon: History },
  { href: '/exchanges', th: 'Exchange', en: 'Connections', icon: ArrowLeftRight },
  { href: '/settings', th: 'ตั้งค่า', en: 'Settings', icon: Settings },
] as const;
