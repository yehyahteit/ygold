/**
 * /api/tu-forecast
 * Scrapes the XAU/USD daily forecast table from tradersunion.com.
 * Returns per-day Low/High/Average in USD per troy oz for up to 5 trading days.
 * Cached server-side for 1 hour.
 */

import { NextResponse } from 'next/server';

export const runtime     = 'nodejs';
export const maxDuration = 30;

export interface TUDayForecast {
  date:    string;  // e.g. "16/06"
  day:     string;  // e.g. "Tuesday"
  low:     number;  // USD per oz
  high:    number;
  average: number;
}

export interface TUForecast {
  days:      TUDayForecast[];  // trading days only (no "Market closed" rows)
  fetchedAt: string;
}

// Server-side cache — 1 hour
let _cache: TUForecast | null = null;
let _cacheAt = 0;
const CACHE_TTL = 60 * 60 * 1000;

async function scrape(): Promise<TUForecast> {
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
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
             '--disable-gpu', '--no-zygote', '--single-process'],
    });

    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', req => {
      if (['image', 'stylesheet', 'font', 'media'].includes(req.resourceType())) req.abort();
      else req.continue();
    });
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36'
    );

    console.log('[tu-forecast] Fetching tradersunion.com daily table...');
    await page.goto(
      'https://tradersunion.com/currencies/forecast/gold/daily-and-weekly/',
      { waitUntil: 'domcontentloaded', timeout: 20000 }
    );
    await new Promise(r => setTimeout(r, 4000));

    const rows = await page.evaluate(() => {
      const results: Array<{
        date: string; day: string;
        low: number; high: number; average: number;
      }> = [];

      // Find all <tr> rows that contain a date pattern like "16/06"
      const trs = Array.from(document.querySelectorAll('tr'));

      for (const tr of trs) {
        const cells = Array.from(tr.querySelectorAll('td')).map(td => td.textContent?.trim() ?? '');
        if (cells.length < 4) continue;

        // Date cell: matches DD/MM pattern
        const dateMatch = cells[0].match(/^\d{2}\/\d{2}$/);
        if (!dateMatch) continue;

        const date = cells[0];
        const day  = cells[1];

        // Skip "Market closed" rows
        if (cells[2].toLowerCase().includes('closed')) continue;

        // Parse prices like $4,356.96
        const parsePrice = (s: string) => {
          const m = s.match(/\$([\d,]+(?:\.\d{1,2})?)/);
          return m ? parseFloat(m[1].replace(/,/g, '')) : 0;
        };

        const low     = parsePrice(cells[2]);
        const high    = parsePrice(cells[3]);
        const average = parsePrice(cells[4] ?? cells[3]);

        if (low > 1000 && high > 1000) {
          results.push({ date, day, low, high, average });
        }
      }

      return results;
    });

    await browser.close();
    browser = null;

    if (rows.length === 0) throw new Error('No table rows found');

    console.log(`[tu-forecast] Got ${rows.length} trading days:`, rows.map(r => `${r.date} avg=$${r.average}`).join(', '));

    return { days: rows, fetchedAt: new Date().toISOString() };

  } catch (err) {
    if (browser) { try { await browser.close(); } catch { /* ignore */ } }
    throw err;
  }
}

export async function GET() {
  try {
    if (_cache && Date.now() - _cacheAt < CACHE_TTL) {
      return NextResponse.json({ success: true, data: _cache });
    }

    const data = await scrape();
    _cache   = data;
    _cacheAt = Date.now();

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('[tu-forecast] Failed:', (err as Error).message);
    return NextResponse.json(
      { success: false, error: 'TradersUnion forecast unavailable' },
      { status: 503 }
    );
  }
}
