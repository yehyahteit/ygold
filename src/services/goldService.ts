/**
 * goldService.ts
 * ──────────────────────────────────────────────────────────────────────────────
 * Backend-only service — scrapes live UAE gold rates from dubaicityofgold.com.
 *
 * Architecture:
 *   Browser → /api/gold-rates → goldService → dubaicityofgold.com (Puppeteer)
 *
 * - Puppeteer launches headless Chrome, waits 4s for JS to render prices
 * - Previous prices come from the last Supabase snapshot (for trend/changePercent)
 * - On scrape failure, falls back to the last saved snapshot from Supabase
 * - On DB failure too, falls back to static mock data
 * - Cached server-side for GOLD_CACHE_TTL seconds (default 5 min)
 */

import { GoldRates, KaratRate, Karat, Trend } from '@/types';
import { MOCK_GOLD_RATES } from '@/lib/mockData';
import { saveSnapshot, getLatestSnapshot } from '@/services/dbService';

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

// ── Karat definitions ─────────────────────────────────────────────────────────
const KARAT_PURITY: Record<Karat, number> = {
  '24K': 24 / 24,
  '22K': 22 / 24,
  '21K': 21 / 24,
  '18K': 18 / 24,
  '14K': 14 / 24,
};

const KARATS: Karat[] = ['24K', '22K', '21K', '18K', '14K'];

// ── Puppeteer scraper ─────────────────────────────────────────────────────────
async function scrapeDubaiCityOfGold(): Promise<GoldRates> {
  let browser: import('puppeteer-core').Browser | null = null;

  try {
    const puppeteer = (await import('puppeteer-core')).default;

    let executablePath: string;
    const isVercel = !!process.env.VERCEL || !!process.env.AWS_LAMBDA_FUNCTION_NAME;

    if (isVercel) {
      const chromium = (await import('@sparticuz/chromium-min')).default;
      executablePath = await chromium.executablePath(
        process.env.CHROMIUM_REMOTE_URL ??
        'https://github.com/Sparticuz/chromium/releases/download/v131.0.1/chromium-v131.0.1-pack.tar'
      );
    } else {
      executablePath =
        process.env.CHROME_PATH ??
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    }

    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-zygote',
        '--single-process',
      ],
    });

    const page = await browser.newPage();

    // Block heavy resources — only need DOM text
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (['image', 'stylesheet', 'font', 'media'].includes(req.resourceType())) {
        req.abort();
      } else {
        req.continue();
      }
    });

    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    );

    console.log('[goldService] Navigating to dubaicityofgold.com …');
    await page.goto('https://dubaicityofgold.com', {
      waitUntil: 'domcontentloaded',
      timeout: 20000,
    });

    // Wait 4 seconds for JS to render the price boxes
    await new Promise(resolve => setTimeout(resolve, 4000));

    const parsed = await page.evaluate(() => {
      const results: Array<{ karat: string; price: number }> = [];
      const pricePattern = /(\d{2})K\s*[-–]\s*AED[\s\S]*?([\d]{3,4}(?:\.\d{2})?)/i;
      const allElements = Array.from(document.querySelectorAll('*'));

      for (const el of allElements) {
        const text = el.textContent?.trim() ?? '';
        const match = text.match(pricePattern);
        if (match && el.children.length <= 3) {
          const karat = match[1] + 'K';
          const price = parseFloat(match[2]);
          if (price >= 100 && price <= 2000 && !results.find(r => r.karat === karat)) {
            results.push({ karat, price });
          }
        }
      }

      // Fallback strategy: find price near karat label
      if (results.length < 3) {
        for (const label of ['24K', '22K', '21K', '18K', '14K']) {
          if (results.find(r => r.karat === label)) continue;
          const els = allElements.filter(
            e => e.textContent?.includes(label) && (e.textContent?.length ?? 0) < 60
          );
          for (const e of els) {
            const m = e.textContent?.match(/([\d]{3,4}(?:\.\d{2})?)/);
            if (m) {
              const p = parseFloat(m[1]);
              if (p >= 100 && p <= 2000) { results.push({ karat: label, price: p }); break; }
            }
          }
        }
      }

      return results;
    });

    await browser.close();
    browser = null;

    const karat24 = parsed.find(r => r.karat === '24K');
    if (!karat24 || parsed.length < 3) {
      throw new Error(`Only ${parsed.length} karat(s) parsed from dubaicityofgold.com`);
    }

    console.log(
      `[goldService] Scraped OK — 24K: AED ${karat24.price}, ` +
      `karats: ${parsed.map(r => r.karat).join(', ')}`
    );

    // Get previous prices from last Supabase snapshot for trend calculation
    const prevSnapshot = await getLatestSnapshot();
    const prevMap: Record<Karat, number> = buildPrevMap(prevSnapshot, karat24.price);

    const rates: KaratRate[] = KARATS.map(karat => {
      const scraped = parsed.find(r => r.karat === karat);
      const pricePerGram = scraped
        ? scraped.price
        : +(karat24.price * KARAT_PURITY[karat]).toFixed(2);
      const prevPrice = prevMap[karat];
      const diff = pricePerGram - prevPrice;
      const trend: Trend = diff > 0.5 ? 'up' : diff < -0.5 ? 'down' : 'stable';
      return {
        karat,
        pricePerGram,
        trend,
        changePercent: prevPrice > 0 ? +((diff / prevPrice) * 100).toFixed(2) : 0,
        previousPrice: prevPrice,
      };
    });

    return {
      rates,
      lastUpdated: new Date().toISOString(),
      source: 'Dubai City of Gold (dubaicityofgold.com)',
      currency: 'AED',
      isMock: false,
    };

  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    console.error('[goldService] Puppeteer scrape failed:', (err as Error).message);

    // Fall back to last saved DB snapshot
    const last = await getLatestSnapshot();
    if (last) {
      console.log('[goldService] Using last DB snapshot as fallback');
      return { ...last, lastUpdated: new Date().toISOString() };
    }

    // Last resort: static mock data
    console.log('[goldService] Using static mock data as last resort');
    return { ...MOCK_GOLD_RATES, lastUpdated: new Date().toISOString() };
  }
}

// ── Build previous price map from last DB snapshot ────────────────────────────
function buildPrevMap(
  prev: GoldRates | null,
  current24K: number
): Record<Karat, number> {
  const map = {} as Record<Karat, number>;
  for (const karat of KARATS) {
    if (prev) {
      const r = prev.rates.find(x => x.karat === karat);
      map[karat] = r?.pricePerGram ?? +(current24K * KARAT_PURITY[karat]).toFixed(2);
    } else {
      // No prior snapshot yet — treat as stable
      map[karat] = +(current24K * KARAT_PURITY[karat]).toFixed(2);
    }
  }
  return map;
}

// ── Public API ────────────────────────────────────────────────────────────────
export async function getLiveGoldRates(): Promise<GoldRates> {
  const cached = getCached('gold_rates');
  if (cached) { console.log('[goldService] Cache hit'); return cached; }
  const rates = await scrapeDubaiCityOfGold();
  setCached('gold_rates', rates);
  // Persist to Supabase — non-blocking
  saveSnapshot(rates).catch(e =>
    console.error('[goldService] Background saveSnapshot error:', e)
  );
  return rates;
}

export async function refreshGoldRates(): Promise<GoldRates> {
  _cache.delete('gold_rates');
  return getLiveGoldRates();
}
