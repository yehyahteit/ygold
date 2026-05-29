'use client';

import { useEffect, useState } from 'react';
import { BarChart2 } from 'lucide-react';
import { PageHeader } from '../ui/PageHeader';
import { HistoryChart } from '../charts/HistoryChart';
import { MarketSummaryCard } from '../ui/MarketSummaryCard';
import { LoadingState } from '../ui/LoadingState';
import { HistoricalDataPoint, MarketSummary } from '@/types';
import { MOCK_MARKET_SUMMARY } from '@/lib/mockData';
import { formatAED, formatPercent } from '@/lib/utils';

export function HistoryClient() {
  const [history, setHistory] = useState<HistoricalDataPoint[]>([]);
  const [summary, setSummary] = useState<MarketSummary>(MOCK_MARKET_SUMMARY);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/history?days=90');
        const json = await res.json();
        if (json.success) {
          setHistory(json.data.history);
          setSummary(json.data.summary);
        }
      } catch { /* use defaults */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Day-over-day stats
  const dayStats = () => {
    if (history.length < 2) return null;
    const last = history[history.length - 1];
    const prev = history[history.length - 2];
    return {
      change24K: last.price24K - prev.price24K,
      changePct24K: ((last.price24K - prev.price24K) / prev.price24K) * 100,
    };
  };
  const stats = dayStats();

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={<BarChart2 size={22} style={{ color: '#C9A94A' }} />}
        title="Historical Trends"
        subtitle="UAE gold price history with trend analysis"
      />

      {loading ? (
        <LoadingState message="Loading historical data..." rows={2} />
      ) : (
        <>
          {/* Stats row */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Day-over-Day (24K)', value: `${stats.change24K > 0 ? '+' : ''}${formatAED(stats.change24K)}`, pct: stats.changePct24K },
                { label: '30D High (24K)',  value: `AED ${formatAED(summary.high30d)}`, pct: null },
                { label: '30D Low (24K)',   value: `AED ${formatAED(summary.low30d)}`, pct: null },
                { label: '30D Volatility', value: `${summary.avgVolatility.toFixed(2)}%`, pct: null },
              ].map(({ label, value, pct }) => (
                <div key={label} className="card">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
                  <p className="text-lg font-black mt-1" style={{ color: 'var(--text-primary)' }}>{value}</p>
                  {pct !== null && (
                    <p className={`text-sm font-semibold ${pct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {formatPercent(pct)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Main chart */}
          <div className="card">
            <h3 className="font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
              Price Chart
            </h3>
            <HistoryChart data={history} />
          </div>

          {/* Trend labels */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { period: '7 Days',  trend: summary.trend7d,  change: summary.change7dPercent  },
              { period: '30 Days', trend: summary.trend30d, change: summary.change30dPercent },
              { period: '90 Days', trend: 'stable' as const, change: -0.12 },
            ].map(({ period, trend, change }) => (
              <div
                key={period}
                className="rounded-xl p-4 text-center"
                style={{
                  backgroundColor: trend === 'bullish'
                    ? 'rgba(52,211,153,0.08)'
                    : trend === 'bearish'
                    ? 'rgba(248,113,113,0.08)'
                    : 'rgba(251,191,36,0.08)',
                  border: `1px solid ${trend === 'bullish' ? 'rgba(52,211,153,0.2)' : trend === 'bearish' ? 'rgba(248,113,113,0.2)' : 'rgba(251,191,36,0.2)'}`,
                }}
              >
                <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>{period}</p>
                <p
                  className="text-2xl font-black mt-2 capitalize"
                  style={{ color: trend === 'bullish' ? '#34d399' : trend === 'bearish' ? '#f87171' : '#fbbf24' }}
                >
                  {trend}
                </p>
                <p className={`text-sm font-semibold mt-1 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {formatPercent(change)}
                </p>
              </div>
            ))}
          </div>

          <MarketSummaryCard summary={summary} />
        </>
      )}
    </div>
  );
}
