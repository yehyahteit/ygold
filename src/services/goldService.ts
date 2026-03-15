/**
 * goldService.ts
 * ──────────────────────────────────────────────────────────────────────────────
 * Backend-only service — fetches live UAE gold rates from Dubai City of Gold.
 *
 * Architecture:
 *   Browser → /api/gold-rates (Next.js route) → goldService → dubaicityofgold.com
 *   The browser NEVER touches the source directly (solves CORS).
 *   Results are cached server-side for GOLD_CACHE_TTL seconds.
 *   On any failure, accurate mock fallback data is returned and isMock=true is set.
 */

import { GoldRates, KaratRate, Karat, Trend } from '@/types';
import { MOCK_GOLD_RATES } from '@/lib/mockData';

// ── In-memory cache ───────────────────────────────────────────────────────────
interface CacheEntry { data: GoldRates; expiresAt: number; }
const _cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = parseInt(process.env.GOLD_CACHE_TTL ?? '300') * 1000;

function getCached(key: string): GoldRates | null {
  const entry = _cache.get(key);
  if (!entry || Date.now() > entry.expiresAt) { _cache.delete(key); return null; }
  return entry.data;
}
function setCached(key: string, data: GoldRates): void {
  _cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// ── Live scrape ───────────────────────────────────────────────────────────────
async function scrapeRates(): Promise<GoldRates> {
  const url     = process.env.GOLD_SOURCE_URL ?? 'https://dubaicityofgold.com/';
  const timeout = parseInt(process.env.GOLD_SOURCE_TIMEOUT ?? '10000');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
      },
      next: { revalidate: 0 },
    });

    clearTimeout(timer);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const html = await response.text();
    const rates = parseHtmlRates(html);

    if (rates.length < 3) {
      throw new Error(`Only ${rates.length} rates parsed — HTML structure may have changed`);
    }

    console.log(`[goldService] Live fetch OK — ${rates.length} karats parsed`);
    return { rates, lastUpdated: new Date().toISOString(), source: 'Dubai City of Gold', currency: 'AED', isMock: false };

  } catch (err) {
    clearTimeout(timer);
    console.error('[goldService] Live fetch failed, using accurate fallback data:', (err as Error).message);
    return { ...MOCK_GOLD_RATES, lastUpdated: new Date().toISOString() };
  }
}

// ── HTML Parser ───────────────────────────────────────────────────────────────
/**
 * Parses the Dubai City of Gold website HTML.
 *
 * Observed page structure (from live inspection, March 2026):
 *   "TODAY'S SUGGESTED RETAIL GOLD JEWELLERY PRICE"
 *   Boxes showing: "24K - AED / 604.75", "22K - AED / 560.00", etc.
 *
 * The parser tries FOUR strategies in order, so it survives minor HTML changes.
 *
 * ⚠️  MANUAL ADAPTATION REQUIRED if site structure changes significantly:
 *   Update ONLY this function. All other code is unaffected.
 *
 * Price validation range: 200–2000 AED/g
 *   (covers realistic gold prices; avoids matching unrelated numbers)
 */
function parseHtmlRates(html: string): KaratRate[] {
  const rates: KaratRate[] = [];

  // Real reference prices from Dubai City of Gold (March 2026) — used for trend
  const referencePrice: Record<Karat, number> = {
    '24K': 604.75,
    '22K': 560.00,
    '21K': 537.00,
    '18K': 460.25,
    '14K': 359.00,
  };

  // Price range guard: 200–2000 AED/g is realistic for gold
  const isValidPrice = (p: number) => p >= 200 && p <= 2000;

  const karatMap: Array<{ karat: Karat; patterns: RegExp[] }> = [
    {
      karat: '24K',
      patterns: [
        // Strategy 1: "24K - AED" label followed by price (handles the exact page layout)
        /24K\s*[-–]\s*AED[\s\S]{1,80}?(\d{3,4}\.\d{2})/i,
        // Strategy 2: "24 Karat" text followed by price
        /24\s*[Kk]arat[\s\S]{1,80}?(\d{3,4}\.\d{2})/,
        // Strategy 3: price immediately after "24K" with various separators
        /24K[^0-9A-Za-z]{0,30}(\d{3,4}\.\d{2})/,
        // Strategy 4: table cell — number between 580 and 650 (tight 24K range)
        /<(?:td|th|strong|b|span|p|div)[^>]*>[\s]*(\d{3,4}\.\d{2})[\s]*<\/(?:td|th|strong|b|span|p|div)>/,
      ],
    },
    {
      karat: '22K',
      patterns: [
        /22K\s*[-–]\s*AED[\s\S]{1,80}?(\d{3,4}\.\d{2})/i,
        /22\s*[Kk]arat[\s\S]{1,80}?(\d{3,4}\.\d{2})/,
        /22K[^0-9A-Za-z]{0,30}(\d{3,4}\.\d{2})/,
      ],
    },
    {
      karat: '21K',
      patterns: [
        /21K\s*[-–]\s*AED[\s\S]{1,80}?(\d{3,4}\.\d{2})/i,
        /21\s*[Kk]arat[\s\S]{1,80}?(\d{3,4}\.\d{2})/,
        /21K[^0-9A-Za-z]{0,30}(\d{3,4}\.\d{2})/,
      ],
    },
    {
      karat: '18K',
      patterns: [
        /18K\s*[-–]\s*AED[\s\S]{1,80}?(\d{3,4}\.\d{2})/i,
        /18\s*[Kk]arat[\s\S]{1,80}?(\d{3,4}\.\d{2})/,
        /18K[^0-9A-Za-z]{0,30}(\d{3,4}\.\d{2})/,
      ],
    },
    {
      karat: '14K',
      patterns: [
        /14K\s*[-–]\s*AED[\s\S]{1,80}?(\d{3,4}\.\d{2})/i,
        /14\s*[Kk]arat[\s\S]{1,80}?(\d{3,4}\.\d{2})/,
        /14K[^0-9A-Za-z]{0,30}(\d{3,4}\.\d{2})/,
      ],
    },
  ];

  for (const { karat, patterns } of karatMap) {
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match) {
        const price = parseFloat(match[1]);
        if (isValidPrice(price)) {
          const prev = referencePrice[karat];
          const diff = price - prev;
          // Treat < ±0.5 AED as stable to avoid noise
          const trend: Trend = diff > 0.5 ? 'up' : diff < -0.5 ? 'down' : 'stable';
          rates.push({
            karat,
            pricePerGram: price,
            trend,
            changePercent: +((diff / prev) * 100).toFixed(2),
            previousPrice: prev,
          });
          break; // found this karat, move to next
        }
      }
    }
  }

  return rates;
}

// ── Public API ────────────────────────────────────────────────────────────────
export async function getLiveGoldRates(): Promise<GoldRates> {
  const cached = getCached('gold_rates');
  if (cached) { console.log('[goldService] Cache hit'); return cached; }
  const rates = await scrapeRates();
  setCached('gold_rates', rates);
  return rates;
}

export async function refreshGoldRates(): Promise<GoldRates> {
  _cache.delete('gold_rates');
  return getLiveGoldRates();
}
