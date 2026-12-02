# API used by the frontend

Conventions follow the existing gateway: JSON `{ "data": { ... } }`, **snake_case**, decimals as **strings**,
money in THB (USD given where the backend already provides it). `userId` is `user_demo` for now.

Legend: ✅ already used by the frontend before this change · 🆕 proposed — please confirm/adjust with the backend team.

## ✅ GET /api/v1/portfolios/{userId}
`data.portfolio` — unchanged shape. **Optional new fields** (UI shows "—" until present):

| field | where | meaning |
|---|---|---|
| `total_cost_basis_thb` | portfolio | total money invested |
| `total_pnl_thb`, `total_pnl_percent` | portfolio | unrealised profit/loss |
| `updated_at` | portfolio | ISO time of last sync ("อัปเดตล่าสุด …") |
| `pnl_thb`, `pnl_percent` | each holding | per-row profit/loss |

The frontend derives "allocation by exchange", "exchanges connected" and per-asset totals from `holdings`,
so no separate exchanges endpoint is needed yet.

## 🆕 GET /api/v1/portfolios/{userId}/history?range=24H|7D|1M|3M|1Y|ALL
```json
{ "data": { "points": [ { "timestamp": "2025-05-18T00:00:00+07:00", "value_thb": "1520000.00" } ] } }
```
Oldest first, ≥ 2 points. Chart scales to the data.

## 🆕 GET /api/v1/portfolios/{userId}/transactions?side=buy|sell|deposit|withdraw&q=text
`side` and `q` optional; `q` matches asset or exchange (case-insensitive). Newest first.
```json
{ "data": { "transactions": [
  { "id": "tx_1", "asset": "BTC", "side": "buy", "exchange": "Bitkub",
    "executed_at": "2025-06-18T14:32:00+07:00", "amount": "0.025", "value_thb": "56480.00" } ] } }
```
`amount` is unsigned; the sign is derived from `side`. Pagination (`cursor`) can be added later.

## 🆕 POST /api/v1/exchanges/{exchange}/sync
Triggers a re-sync of one exchange (name as in `holdings[].exchange`). Respond `200/202`. The frontend then refetches the portfolio.

## Behaviour the backend should know
- `404` / `501` on a 🆕 endpoint → frontend uses seed data + "ข้อมูลตัวอย่าง" badge (so UI works before the endpoint exists).
- `401`, `500`, etc. → error box with a retry button.
- Requests send `credentials: 'include'` — enable CORS with credentials for the frontend origin if cookies are used.
- Never return exchange API keys/secrets to the browser.

## Not covered yet
Login, connecting a new exchange, disconnecting, delete-all-data, settings persistence, pagination.
