'use client';

import { useEffect, useState } from 'react';
import { useFxRates } from '@/lib/store';

interface Props {
  aedAmount: number;
}

interface XautPrice {
  usd: number;
  change24h: number;
}

export function FxStrip({ aedAmount }: Props) {
  const { fxRates, loading } = useFxRates();
  const [xaut, setXaut] = useState<XautPrice | null>(null);

  // Fetch XAUT price from CoinGecko on mount
  useEffect(() => {
    fetch('/api/xaut-price')
      .then(r => r.json())
      .then(d => { if (d.usd) setXaut(d); })
      .catch(() => {}); // silent fail — XAUT is supplementary
  }, []);

  if (loading && !fxRates) {
    return (
      <div className="flex items-center gap-2 mt-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-6 w-20 rounded-md animate-pulse"
            style={{ backgroundColor: 'rgba(201,169,74,0.08)' }} />
        ))}
      </div>
    );
  }

  if (!fxRates) return null;

  const TROY_OZ = 31.1035;
  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usdRate = fxRates.rates['USD'];
  const aedOz   = fmt(aedAmount * TROY_OZ);
  const usdGram = usdRate ? fmt(aedAmount * usdRate) : null;
  const usdOz   = usdRate ? fmt(aedAmount * TROY_OZ * usdRate) : null;

  const chip = (content: string, gold = false, tether = false) => (
    <span
      className="text-xs font-semibold px-2 py-0.5 rounded-md"
      style={{
        backgroundColor: tether ? 'rgba(80,175,149,0.12)' : gold ? 'rgba(201,169,74,0.12)' : 'rgba(201,169,74,0.08)',
        border: `1px solid ${tether ? 'rgba(80,175,149,0.3)' : gold ? 'rgba(201,169,74,0.25)' : 'rgba(201,169,74,0.15)'}`,
        color: tether ? '#50AF95' : gold ? '#C9A94A' : 'var(--text-secondary)',
      }}
    >
      {content}
    </span>
  );

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">

      {/* Per gram */}
      <div className="flex items-center gap-2">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>1g</span>
        {usdGram && chip(`$${usdGram}`)}
      </div>

      {/* Per ounce */}
      <div className="flex items-center gap-2">
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>1 oz</span>
        {chip(`AED ${aedOz}`, true)}
        {usdOz && chip(`$${usdOz}`)}
      </div>

      {/* XAUT (Tether Gold) live price */}
      {xaut && (
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>XAUT</span>
          {chip(`$${fmt(xaut.usd)}`, false, true)}
          <span
            className="text-xs font-medium"
            style={{ color: xaut.change24h >= 0 ? '#34d399' : '#f87171' }}
          >
            {xaut.change24h >= 0 ? '▲' : '▼'} {Math.abs(xaut.change24h).toFixed(2)}%
          </span>
        </div>
      )}

    </div>
  );
}
