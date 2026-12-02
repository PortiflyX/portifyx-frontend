import type { Holding } from './api';

export const num = (s?: string | number | null): number => {
  const n = typeof s === 'number' ? s : parseFloat(s ?? '');
  return Number.isFinite(n) ? n : 0;
};

const NAMES: Record<string, string> = { BTC: 'Bitcoin', ETH: 'Ethereum', SOL: 'Solana', USDT: 'Tether', XRP: 'XRP', THB: 'Thai Baht' };
const COLORS: Record<string, string> = { BTC: '#f7931a', ETH: '#627eea', SOL: '#9945ff', USDT: '#26a17b', XRP: '#1a1a1a', THB: '#0f9a94' };
export const assetName = (a: string) => NAMES[a] || a;
export const coinColor = (a: string) => COLORS[a] || '#64748b';
const EX: Record<string, [string, string]> = { bitkub: ['B', '#22b573'], binance: ['BN', '#f0b90b'], okx: ['O', '#1f2933'], bybit: ['BY', '#b07cf0'] };
export const exStyle = (name: string): [string, string] => EX[name.toLowerCase()] || [name.slice(0, 2).toUpperCase(), '#64748b'];

export interface AssetRow {
  asset: string; name: string; amount: number; price: number; value: number;
  pnl: number | null; pnlPct: number | null; share: number;
}

/** Group per-exchange holdings into one row per asset (optionally for a single exchange). */
export function aggregateAssets(holdings: Holding[], exchange = 'All'): AssetRow[] {
  const rows = new Map<string, AssetRow>();
  for (const h of holdings) {
    if (exchange !== 'All' && h.exchange.toLowerCase() !== exchange.toLowerCase()) continue;
    const r = rows.get(h.asset) ?? { asset: h.asset, name: assetName(h.asset), amount: 0, price: num(h.price_thb), value: 0, pnl: null, pnlPct: null, share: 0 };
    r.amount += num(h.amount);
    r.value += num(h.value_thb);
    if (h.pnl_thb !== undefined) r.pnl = (r.pnl ?? 0) + num(h.pnl_thb);
    rows.set(h.asset, r);
  }
  const list = [...rows.values()].sort((a, b) => b.value - a.value);
  const total = list.reduce((s, r) => s + r.value, 0) || 1;
  for (const r of list) {
    r.share = (r.value / total) * 100;
    if (r.pnl !== null && r.value - r.pnl > 0) r.pnlPct = (r.pnl / (r.value - r.pnl)) * 100;
  }
  return list;
}

export interface ExchangeRow { name: string; value: number; count: number; pct: number }
export function byExchange(holdings: Holding[]): ExchangeRow[] {
  const m = new Map<string, { value: number; assets: Set<string> }>();
  for (const h of holdings) {
    const e = m.get(h.exchange) ?? { value: 0, assets: new Set<string>() };
    e.value += num(h.value_thb);
    if (num(h.value_thb) > 0) e.assets.add(h.asset);
    m.set(h.exchange, e);
  }
  const total = [...m.values()].reduce((s, e) => s + e.value, 0) || 1;
  return [...m.entries()].map(([name, e]) => ({ name, value: e.value, count: e.assets.size, pct: (e.value / total) * 100 }))
    .sort((a, b) => b.value - a.value);
}

/** Keep the top n items and merge the rest into "อื่นๆ". */
export function topN(items: { label: string; pct: number }[], n: number) {
  if (items.length <= n + 1) return items;
  const rest = items.slice(n).reduce((s, i) => s + i.pct, 0);
  return [...items.slice(0, n), { label: 'อื่นๆ', pct: rest }];
}
