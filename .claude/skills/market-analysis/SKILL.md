---
name: market-analysis
description: >
  Project skill for the Market Pulse stock analysis app (Next.js 14 + Tailwind CSS).
  Use this skill whenever the user asks about running the app, adding stocks, modifying
  API routes, changing the UI, debugging data issues, or extending features in this
  ai-market-analysis project. Trigger on any question about the dev server, stock data,
  Yahoo Finance integration, or the app's components and architecture.
---

# Market Pulse — Project Skill

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS v3 |
| Data | `yahoo-finance2` v3 — **no API key needed** |
| Charts | Recharts v2 |
| Icons | Lucide React |

---

## Running the app

```bash
npm run dev        # dev server → http://localhost:3000
npm run build      # production build
npm start          # serve production build
```

---

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/trending` | GET | Returns live data for the 3 hot stocks (NVDA, TSLA, AAPL) with 14-day sparklines |
| `/api/search?q=<query>` | GET | Autocomplete search — worldwide equities and ETFs |
| `/api/quote/[symbol]` | GET | Full report: price, 90-day history, 14 key metrics, company profile |

### Changing the hot stocks
Edit `HOT_SYMBOLS` in [`app/api/trending/route.ts`](../../app/api/trending/route.ts):
```ts
const HOT_SYMBOLS = ["NVDA", "TSLA", "AAPL"]; // change any symbol here
```

---

## Component map

```
app/
  page.tsx              ← main page: layout, state, hot stocks + detail panel
  globals.css           ← dark theme vars, scrollbar, recharts overrides
  api/
    trending/route.ts   ← hot stocks API (server-side)
    search/route.ts     ← autocomplete API (server-side)
    quote/[symbol]/route.ts  ← full quote + history API (server-side)

components/
  StockCard.tsx         ← hot stock card (price, change, sparkline, volume, mkt cap)
  Sparkline.tsx         ← mini 14-point line chart inside StockCard
  SearchBar.tsx         ← debounced search input with dropdown results
  StockDetail.tsx       ← full report panel (chart, metrics grid, company info)
  PriceChart.tsx        ← 90-day area chart used inside StockDetail
```

---

## Key patterns

### Fetching stock data (server-side)
```ts
import YahooFinance from "yahoo-finance2";
const yf = new YahooFinance();

// Real-time quote
const quote = await yf.quote("AAPL");

// Autocomplete search
const results = await yf.search("Apple", { quotesCount: 6, newsCount: 0 });

// Historical prices
const history = await yf.historical("AAPL", {
  period1: "2024-01-01",
  period2: "2024-04-01",
  interval: "1d",
});

// Fundamentals (P/E, sector, description, etc.)
const summary = await yf.quoteSummary("AAPL", {
  modules: ["summaryProfile", "summaryDetail", "financialData", "defaultKeyStatistics"],
});
```

### Adding a new metric to the detail panel
1. Fetch it in [`app/api/quote/[symbol]/route.ts`](../../app/api/quote/[symbol]/route.ts) and include in the JSON response
2. Add it to the `StockData` interface in [`components/StockDetail.tsx`](../../components/StockDetail.tsx)
3. Add a `<Metric label="..." value={...} />` in the metrics grid section

### Prop naming convention
`StockCard` uses short prop names (`price`, `change`, `changePercent`).
The `TrendingStock` interface in `page.tsx` uses full Yahoo Finance names (`regularMarketPrice`, etc.).
Map explicitly when passing from trending data to `StockCard` — don't spread directly.

---

## GitHub repo
`https://github.com/vishal-0411/ai-market-analysis`

## Data attribution
All data from Yahoo Finance (unofficial API). For informational purposes only — not financial advice.
