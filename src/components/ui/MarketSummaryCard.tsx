'use client';

import { MarketSummary } from '@/types';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatAED, formatPercent } from '@/lib/utils';

interface Props {
  summary: MarketSummary;
}

export function MarketSummaryCard({ summary }: Props) {
  const trend7dUp = summary.change7dPercent >= 0;
  const trend30dUp = summary.change30dPercent >= 0;

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Activity size={18} style={{ color: '#C9A94A' }} />
        <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
          Market Summary
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* 7-day */}
        <div
          className="rounded-xl p-3"
          style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>7-Day</p>
          <div className="flex items-center gap-1.5 mt-1">
            {trend7dUp
              ? <TrendingUp size={16} className="text-emerald-400" />
              : <TrendingDown size={16} className="text-red-400" />}
            <span
              className={`text-base font-black ${trend7dUp ? 'text-emerald-400' : 'text-red-400'}`}
            >
              {formatPercent(summary.change7dPercent)}
            </span>
          </div>
          <p className="text-xs mt-0.5 capitalize font-medium"
            style={{ color: summary.trend7d === 'bullish' ? '#34d399' : summary.trend7d === 'bearish' ? '#f87171' : '#fbbf24' }}>
            {summary.trend7d}
          </p>
        </div>

        {/* 30-day */}
        <div
          className="rounded-xl p-3"
          style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>30-Day</p>
          <div className="flex items-center gap-1.5 mt-1">
            {trend30dUp
              ? <TrendingUp size={16} className="text-emerald-400" />
              : <TrendingDown size={16} className="text-red-400" />}
            <span
              className={`text-base font-black ${trend30dUp ? 'text-emerald-400' : 'text-red-400'}`}
            >
              {formatPercent(summary.change30dPercent)}
            </span>
          </div>
          <p className="text-xs mt-0.5 capitalize font-medium"
            style={{ color: summary.trend30d === 'bullish' ? '#34d399' : summary.trend30d === 'bearish' ? '#f87171' : '#fbbf24' }}>
            {summary.trend30d}
          </p>
        </div>

        {/* 30d high */}
        <div
          className="rounded-xl p-3"
          style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>30D High</p>
          <p className="text-base font-black mt-1 text-emerald-400">
            {formatAED(summary.high30d)}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>AED/g</p>
        </div>

        {/* 30d low */}
        <div
          className="rounded-xl p-3"
          style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>30D Low</p>
          <p className="text-base font-black mt-1 text-red-400">
            {formatAED(summary.low30d)}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>AED/g</p>
        </div>
      </div>

      <div
        className="flex items-center justify-between rounded-xl px-3 py-2.5"
        style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
      >
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Avg. Daily Volatility</span>
        <span className="text-sm font-semibold" style={{ color: '#C9A94A' }}>
          {summary.avgVolatility.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}
