import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Cache XAUT price for 5 minutes server-side
let _cache: { usd: number; change24h: number; fetchedAt: number } | null = null;
const CACHE_TTL = 5 * 60 * 1000;

export async function GET() {
  try {
    if (_cache && Date.now() - _cache.fetchedAt < CACHE_TTL) {
      return NextResponse.json(_cache);
    }

    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=tether-gold&vs_currencies=usd&include_24hr_change=true',
      { signal: AbortSignal.timeout(6000) }
    );

    if (!res.ok) throw new Error(`CoinGecko ${res.status}`);

    const json = await res.json() as {
      'tether-gold'?: { usd?: number; usd_24h_change?: number };
    };

    const entry = json['tether-gold'];
    if (!entry?.usd) throw new Error('No XAUT price');

    _cache = {
      usd:       entry.usd,
      change24h: entry.usd_24h_change ?? 0,
      fetchedAt: Date.now(),
    };

    return NextResponse.json(_cache);
  } catch (err) {
    console.error('[/api/xaut-price]', (err as Error).message);
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
