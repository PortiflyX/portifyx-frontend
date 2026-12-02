# portifyx-frontend

Next.js 15 (App Router) + TypeScript + Tailwind + TanStack Query + Zustand web app for PortifyX —
multi-exchange, read-only crypto portfolio tracker. UI is Thai, light/dark theme, responsive
(bottom nav on mobile, sidebar on desktop).

## Pages
| Route | What |
|---|---|
| `/` | Overview: net worth, stats, value chart, allocation donuts, top holdings |
| `/assets` | All holdings, filter by exchange |
| `/transactions` | Search / filter by type, CSV export |
| `/exchanges` | Connected exchanges, per-exchange sync |
| `/settings` | Currency, theme, language, small-balance filter, BE/CE year |

## Getting started
```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run dev                    # http://localhost:3000
```

## Talking to the backend
All requests live in `lib/api.ts` (React Query hooks). Base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:8080`).

- Existing endpoint used as-is: `GET /api/v1/portfolios/{userId}`.
- Proposed endpoints (history, transactions, sync): see **docs/API.md**.
- While the backend is unreachable or an endpoint answers `404/501`, the app falls back to built-in seed data and
  shows a **"ข้อมูลตัวอย่าง"** badge. Other errors (401/500) are shown in the UI, never hidden.
- `NEXT_PUBLIC_USE_MOCK=true` skips the network entirely (UI work without the backend).

## Structure
```
app/            routes (page.tsx per route), layout, providers
components/
  layout/       sidebar, topbar, bottom-nav
  portfolio/    net-worth-card, stat-cards, value-chart, allocation-card, donut, holding-table, exchange-card
  ui/           seg (segmented control), states (skeleton/error/empty/Async), count-up, page-header
lib/
  api.ts        types, fetch + fallback, React Query hooks, seed data
  store.ts      Zustand UI settings (persisted in localStorage)
  format.ts     money/date formatting that follows UI settings (currency, masking, BE/CE)
  portfolio.ts  pure helpers: aggregate holdings by asset / exchange
```

## Notes
- UI settings (currency, theme, masking...) are client-side only for now (localStorage); no settings endpoint is assumed.
- The language toggle is stored but strings are Thai only.
- Disabled buttons (connect / disconnect exchange, delete data) wait for backend endpoints.
