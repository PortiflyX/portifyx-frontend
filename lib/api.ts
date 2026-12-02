import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

/* ---------------- types (backend convention: snake_case, decimals as strings) ---------------- */
export interface Holding {
  exchange: string;
  asset: string;
  amount: string;
  price_thb: string;
  price_usd: string;
  value_thb: string;
  value_usd: string;
  pnl_thb?: string;      // optional – not in backend yet
  pnl_percent?: string;  // optional – not in backend yet
}
export interface AssetAllocation { asset: string; percentage: string; value_thb: string }
export interface PortfolioData {
  id?: string;
  user_id: string;
  total_net_worth_thb: string;
  total_net_worth_usd: string;
  change_24h_percent: string;
  change_24h_thb: string;
  total_cost_basis_thb?: string; // optional – not in backend yet
  total_pnl_thb?: string;        // optional – not in backend yet
  total_pnl_percent?: string;    // optional – not in backend yet
  updated_at?: string;           // optional – ISO timestamp of last sync
  holdings: Holding[];
  allocations: AssetAllocation[];
}
export type Range = '24H' | '7D' | '1M' | '3M' | '1Y' | 'ALL';
export const RANGES: Range[] = ['24H', '7D', '1M', '3M', '1Y', 'ALL'];
export interface HistoryPoint { timestamp: string; value_thb: string }
export type TxSide = 'buy' | 'sell' | 'deposit' | 'withdraw';
export interface Transaction {
  id: string; asset: string; side: TxSide; exchange: string;
  executed_at: string; amount: string; value_thb: string;
}

/** `mock: true` means the value came from local seed data, not the backend. */
export interface Sourced<T> { value: T; mock: boolean }

/* ---------------- transport ---------------- */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const FORCE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === 'true';
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * GET with graceful fallback to seed data while the backend is unavailable or the endpoint
 * isn't built yet (network error, 404, 501). Other errors (401, 500...) are thrown so the UI shows them.
 */
async function fetchOr<T>(path: string, pick: (json: any) => T, fallback: () => T): Promise<Sourced<T>> {
  if (FORCE_MOCK) { await wait(400); return { value: fallback(), mock: true }; }
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { headers: { 'Content-Type': 'application/json' }, credentials: 'include' });
  } catch (err) {
    console.warn(`API unreachable (${path}); using seed data`, err);
    return { value: fallback(), mock: true };
  }
  if (res.status === 404 || res.status === 501) {
    console.warn(`${path} not implemented yet; using seed data`);
    return { value: fallback(), mock: true };
  }
  if (!res.ok) throw new Error(`โหลดข้อมูลไม่สำเร็จ (${res.status} ${res.statusText})`);
  return { value: pick(await res.json()), mock: false };
}

/* ---------------- seed data ---------------- */
const FX = 36.3;
const d2 = (n: number) => n.toFixed(2);
const PRICE_THB: Record<string, number> = { BTC: 2250000, ETH: 102200, SOL: 4963, USDT: 36.3, XRP: 67.5 };
const ASSET_PNL: Record<string, [number, number]> = { BTC: [128430, 15.4], ETH: [42860, 12.3], SOL: [-15240, -6.7], USDT: [2180, 1.3], XRP: [-640, -4.9] };
// THB value per exchange per asset
const MATRIX: Record<string, Record<string, number>> = {
  Bitkub: { BTC: 500000, ETH: 100000, SOL: 80000, USDT: 55420 },
  Binance: { BTC: 250000, ETH: 150000, SOL: 60000, USDT: 27260, XRP: 2000 },
  OKX: { BTC: 150000, ETH: 100000, SOL: 40000, USDT: 24860 },
  Bybit: { BTC: 64230, ETH: 42580, SOL: 31420, USDT: 58592, XRP: 10500 },
};

function seedPortfolio(): PortfolioData {
  const assetTotal: Record<string, number> = {};
  for (const rows of Object.values(MATRIX)) for (const [a, v] of Object.entries(rows)) assetTotal[a] = (assetTotal[a] || 0) + v;
  const total = Object.values(assetTotal).reduce((a, b) => a + b, 0);
  const pnl = Object.values(ASSET_PNL).reduce((a, [p]) => a + p, 0);
  const holdings: Holding[] = [];
  for (const [exchange, rows] of Object.entries(MATRIX)) {
    for (const [asset, v] of Object.entries(rows)) {
      const [p, pct] = ASSET_PNL[asset];
      const price = PRICE_THB[asset];
      holdings.push({
        exchange, asset, amount: (v / price).toFixed(8), price_thb: d2(price), price_usd: d2(price / FX),
        value_thb: d2(v), value_usd: d2(v / FX), pnl_thb: d2(p * (v / assetTotal[asset])), pnl_percent: pct.toFixed(1),
      });
    }
  }
  const allocations = Object.entries(assetTotal).sort((a, b) => b[1] - a[1])
    .map(([asset, v]) => ({ asset, percentage: d2((v / total) * 100), value_thb: d2(v) }));
  return {
    user_id: 'user_demo', total_net_worth_thb: d2(total), total_net_worth_usd: d2(total / FX),
    change_24h_percent: '1.07', change_24h_thb: '18420.32',
    total_cost_basis_thb: d2(total - pnl), total_pnl_thb: d2(pnl), total_pnl_percent: d2((pnl / (total - pnl)) * 100),
    updated_at: new Date(Date.now() - 120000).toISOString(), holdings, allocations,
  };
}

const N: Record<Range, number> = { '24H': 24, '7D': 14, '1M': 30, '3M': 45, '1Y': 60, ALL: 80 };
const STEP: Record<Range, number> = { '24H': 3600e3, '7D': 43200e3, '1M': 86400e3, '3M': 172800e3, '1Y': 518400e3, ALL: 1036800e3 };
function seedHistory(range: Range): HistoryPoint[] {
  const n = N[range];
  const end = parseFloat(seedPortfolio().total_net_worth_thb);
  let s = n + 3, v = 20;
  const raw: number[] = [];
  for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; v += (s / 233280 - 0.38) * 6 + 0.5; raw.push(Math.max(v, 5)); }
  const k = end / raw[n - 1];
  return raw.map((x, i) => ({ timestamp: new Date(Date.now() - (n - 1 - i) * STEP[range]).toISOString(), value_thb: d2(x * k) }));
}

const SEED_TX: Transaction[] = [
  { id: 'tx_1', asset: 'BTC', side: 'buy', exchange: 'Bitkub', executed_at: '2025-06-18T14:32:00+07:00', amount: '0.025', value_thb: '56480.00' },
  { id: 'tx_2', asset: 'ETH', side: 'deposit', exchange: 'Binance', executed_at: '2025-06-17T09:15:00+07:00', amount: '0.80', value_thb: '81760.00' },
  { id: 'tx_3', asset: 'SOL', side: 'sell', exchange: 'Bybit', executed_at: '2025-06-15T21:04:00+07:00', amount: '8.40', value_thb: '41330.00' },
  { id: 'tx_4', asset: 'USDT', side: 'withdraw', exchange: 'OKX', executed_at: '2025-06-12T11:48:00+07:00', amount: '500', value_thb: '18140.00' },
];

/* ---------------- hooks ---------------- */
export function usePortfolio(userId: string = 'user_demo') {
  return useQuery({
    queryKey: ['portfolio', userId],
    queryFn: () => fetchOr(`/api/v1/portfolios/${userId}`, (j) => j.data.portfolio as PortfolioData, seedPortfolio),
    staleTime: 1000 * 30,
  });
}

export function usePortfolioHistory(range: Range, userId: string = 'user_demo') {
  return useQuery({
    queryKey: ['history', userId, range],
    queryFn: () => fetchOr(`/api/v1/portfolios/${userId}/history?range=${range}`, (j) => j.data.points as HistoryPoint[], () => seedHistory(range)),
    staleTime: 1000 * 60,
    placeholderData: keepPreviousData,
  });
}

export function useTransactions(side: TxSide | '', search: string, userId: string = 'user_demo') {
  const qs = new URLSearchParams(Object.entries({ side, q: search }).filter(([, v]) => v)).toString();
  return useQuery({
    queryKey: ['transactions', userId, side, search],
    queryFn: () => fetchOr(`/api/v1/portfolios/${userId}/transactions${qs ? `?${qs}` : ''}`, (j) => j.data.transactions as Transaction[],
      () => SEED_TX.filter((t) => (!side || t.side === side) && (t.asset + t.exchange).toLowerCase().includes(search.toLowerCase()))),
    placeholderData: keepPreviousData,
  });
}

export function useSyncExchange(userId: string = 'user_demo') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (exchange: string) => {
      if (!FORCE_MOCK) {
        try {
          const res = await fetch(`${API_BASE_URL}/api/v1/exchanges/${encodeURIComponent(exchange)}/sync`, { method: 'POST', credentials: 'include' });
          if (res.ok) return;
          if (res.status !== 404 && res.status !== 501) throw new Error(`HTTP ${res.status}`);
        } catch (e) {
          if (!(e instanceof TypeError)) throw e; // network error -> fall through to simulated sync
        }
      }
      await wait(1500);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['portfolio', userId] }),
  });
}
