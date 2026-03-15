# 🌟 YGold — Live UAE Gold Rates & Forecast Dashboard

> A premium, production-ready Next.js web application for real-time UAE gold prices in AED, powered by Dubai City of Gold.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Live Gold Rates** | 24K, 22K, 21K, 18K — price/gram in AED with trend indicators |
| **5-Day Forecast** | AI-assisted price projection with confidence ranges |
| **Historical Trends** | 7, 30, 90-day charts with bullish/bearish/stable labels |
| **Gold Calculator** | Enter grams + karat → instant AED value |
| **Price Alerts** | Set target price alerts (client-side + email-ready API) |
| **Dark / Light Mode** | Premium dark default, with light mode toggle |
| **English / Arabic** | Full RTL support for Arabic |
| **Responsive** | Desktop, tablet, and mobile optimised |

---

## 🏗 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | SSR, API routes, Edge-ready, Vercel-native |
| **Language** | TypeScript | Type safety, maintainability |
| **Styling** | Tailwind CSS | Utility-first, fast, consistent |
| **Charts** | Recharts | Lightweight React charting library |
| **State** | Zustand + localStorage persist | Simple, fast global state |
| **Scraper** | Built-in fetch + regex parser | No extra dependencies |
| **Forecast** | Custom SMA + linear regression | Transparent, explainable |

---

## 📁 Project Structure

```
ygold/
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── page.tsx           # Dashboard
│   │   ├── rates/             # Live rates page
│   │   ├── forecast/          # 5-day forecast
│   │   ├── history/           # Historical trends
│   │   ├── calculator/        # Gold calculator
│   │   ├── alerts/            # Price alerts
│   │   ├── settings/          # User settings
│   │   ├── about/             # About / disclaimer
│   │   └── api/               # Backend proxy API routes
│   │       ├── gold-rates/    # GET live rates (proxies Dubai City of Gold)
│   │       ├── forecast/      # GET 5-day forecast
│   │       ├── history/       # GET historical data
│   │       └── alerts/        # GET/POST/DELETE alerts
│   ├── components/
│   │   ├── layout/            # AppShell, Navbar, Sidebar, Footer
│   │   ├── features/          # GoldRateCard, ForecastCard, Calculator, etc.
│   │   ├── charts/            # MiniTrendChart, HistoryChart, ForecastChart
│   │   └── ui/                # LoadingState, ErrorState, PageHeader, KPICard
│   ├── services/
│   │   ├── goldService.ts     # Fetches + parses Dubai City of Gold
│   │   └── forecastService.ts # SMA + linear regression forecast engine
│   ├── lib/
│   │   ├── store.ts           # Zustand global state
│   │   ├── mockData.ts        # Mock data + generators
│   │   ├── utils.ts           # Formatting, calculations, helpers
│   │   └── i18n.ts            # English / Arabic translations
│   ├── types/
│   │   ├── gold.ts            # Gold domain types
│   │   └── index.ts           # Barrel exports
│   └── locales/
│       ├── en/common.json     # English strings
│       └── ar/common.json     # Arabic strings
├── public/
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
└── package.json
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Edit .env.local — no secret keys required for basic usage
```

### 3. Run development server
```bash
npm run dev
# Open http://localhost:3000
```

### 4. Build for production
```bash
npm run build
npm run start
```

---

## 🌍 Deployment (Vercel — Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Or connect your GitHub repository to Vercel for automatic CI/CD.
The `vercel.json` file is preconfigured.

---

## 🔌 Data Source Architecture

```
Browser                Backend API Route         Dubai City of Gold
  │                          │                           │
  │  GET /api/gold-rates     │                           │
  │─────────────────────────▶│                           │
  │                          │  HTTP GET (server-side)   │
  │                          │──────────────────────────▶│
  │                          │◀──────────────────────────│
  │                          │  Parse HTML → rates       │
  │                          │  Cache 5 min              │
  │◀─────────────────────────│                           │
  │  JSON: { rates, source } │                           │
```

- **CORS-safe**: The browser never touches `dubaicityofgold.com` directly
- **Cache**: In-memory cache (5 min TTL) prevents rate limiting
- **Fallback**: Mock data served if live fetch fails, clearly flagged in UI
- **Swappable**: Replace `goldService.ts` to use any gold API — zero frontend changes

---

## ⚠️ HTML Parser Notice

The `goldService.ts` parser uses regex pattern matching against Dubai City of Gold's HTML.
If the website changes its layout, update the `parseHtmlRates()` function in
`src/services/goldService.ts`. The parser is isolated — all other code remains unchanged.

For production, consider:
1. Subscribing to an official gold data API (e.g. GoldAPI.io, Metals-API)
2. Simply replace `getLiveGoldRates()` in `goldService.ts`

---

## 🔮 Forecast Methodology

The 5-day forecast uses:
1. **7-day Simple Moving Average** to smooth noise
2. **Linear Regression** on the smoothed data to find the trend slope
3. **Historical standard deviation** for confidence interval width
4. Confidence widens by ~12% per day to reflect increasing uncertainty

This is intentionally simple and explainable. To upgrade to ARIMA or Prophet,
replace `buildForecast()` in `src/services/forecastService.ts`.

---

## 🔐 Security

- No sensitive credentials required for basic operation
- API routes have CORS headers set
- Security headers applied globally via `next.config.js` and `vercel.json`
- User data (alerts, settings) stored client-side only in localStorage

---

## 📜 Disclaimer

> Forecasts and rates are for informational purposes only and do not constitute
> financial advice. Always consult a qualified financial advisor before making
> investment decisions.

---

## 📄 License

MIT — See LICENSE file.

---

*Built with ❤️ for the UAE gold market.*
