'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, BarChart2, Calculator, Bell } from 'lucide-react';
import Link from 'next/link';
import { GoldRatesGrid } from './GoldRatesGrid';
import { LastSyncWidget } from './LastSyncWidget';
import { FxStrip } from './FxStrip';
import { MiniTrendChart } from '../charts/MiniTrendChart';
import { MarketSummaryCard } from '../ui/MarketSummaryCard';
import { KPICard } from '../ui/KPICard';
import { useAppStore } from '@/lib/store';
import { formatAED, formatPercent } from '@/lib/utils';
import { HistoricalDataPoint, MarketSummary } from '@/types';
import { generateMockHistory, MOCK_MARKET_SUMMARY } from '@/lib/mockData';

export function DashboardClient() {
  const { rates } = useAppStore();
  const [history, setHistory] = useState<HistoricalDataPoint[]>([]);
  const [summary, setSummary] = useState<MarketSummary>(MOCK_MARKET_SUMMARY);

  useEffect(() => {
    const h = generateMockHistory(30);
    setHistory(h);
  }, []);

  const rate24K = rates?.rates.find(r => r.karat === '24K');

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero */}
      <div
        className="rounded-2xl p-6 sm:p-8 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(201,169,74,0.15) 0%, rgba(232,201,107,0.05) 100%)',
          border: '1px solid rgba(201,169,74,0.25)',
        }}
      >
        {/* Background decoration */}
        <div
          className="absolute top-0 right-0 w-64 h-64 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(201,169,74,0.08) 0%, transparent 70%)',
            transform: 'translate(30%, -30%)',
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: '#C9A94A' }}
            />
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              LIVE · UAE GOLD MARKET
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black mb-2" style={{ color: 'var(--text-primary)' }}>
            UAE Gold Rates
          </h1>
          <p className="text-base mb-1" style={{ color: 'var(--text-muted)' }}>
            Live prices in AED · Source: Dubai City of Gold
          </p>

          {rate24K && (
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-5xl font-black gold-text tabular-nums">
                {formatAED(rate24K.pricePerGram)}
              </span>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>AED / gram</p>
                <p className={`text-sm font-semibold ${rate24K.changePercent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {formatPercent(rate24K.changePercent)} today
                </p>
              </div>
              <span className="text-sm px-2 py-0.5 rounded font-bold" style={{ backgroundColor: 'rgba(201,169,74,0.2)', color: '#C9A94A' }}>
                24K
              </span>
            </div>
          )}

          {/* FX strip — live currency equivalents */}
          {rate24K && <FxStrip aedAmount={rate24K.pricePerGram} />}
        </div>
      </div>

      {/* Sync widget */}
      <LastSyncWidget />

      {/* Gold Rate Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="section-title">All Karats</h2>
            <p className="section-subtitle">Price per gram in AED</p>
          </div>
          <Link href="/rates" className="ghost-btn text-xs">
            View All →
          </Link>
        </div>
        <GoldRatesGrid />
      </section>

      {/* Mini chart + Market Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mini chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                30-Day Trend (24K)
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Price per gram in AED
              </p>
            </div>
            <Link href="/history" className="ghost-btn text-xs">History →</Link>
          </div>
          {history.length > 0 && (
            <MiniTrendChart data={history} karat="24K" height={140} />
          )}
        </div>

        {/* Market summary */}
        <MarketSummaryCard summary={summary} />
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KPICard
          label="7D Change"
          value={formatPercent(summary.change7dPercent)}
          subvalue={summary.trend7d}
          icon={TrendingUp}
          trend={summary.change7dPercent >= 0 ? 'up' : 'down'}
          color="#34d399"
        />
        <KPICard
          label="30D High"
          value={`AED ${formatAED(summary.high30d)}`}
          subvalue="All-time high (30d)"
          icon={BarChart2}
          color="#C9A94A"
        />
        <KPICard
          label="30D Low"
          value={`AED ${formatAED(summary.low30d)}`}
          subvalue="Support level"
          icon={TrendingUp}
          color="#f87171"
        />
        <KPICard
          label="Volatility"
          value={`${summary.avgVolatility.toFixed(2)}%`}
          subvalue="Daily avg. swing"
          icon={BarChart2}
          color="#fbbf24"
        />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { href: '/forecast',   label: '5-Day Forecast',     icon: '📈', desc: 'AI price predictions' },
          { href: '/history',    label: 'Historical Trends',  icon: '📊', desc: '7, 30, 90-day charts' },
          { href: '/calculator', label: 'Gold Calculator',    icon: '🧮', desc: 'Calculate AED value' },
          { href: '/alerts',     label: 'Price Alerts',       icon: '🔔', desc: 'Set target alerts' },
        ].map(({ href, label, icon, desc }) => (
          <Link
            key={href}
            href={href}
            className="card-hover rounded-xl p-4 text-center transition-all duration-200 group"
            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-sm font-semibold group-hover:text-yellow-400 transition-colors"
              style={{ color: 'var(--text-primary)' }}>
              {label}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
