'use client';

import { TrendingUp, ExternalLink } from 'lucide-react';
import { PageHeader } from '../ui/PageHeader';
import { GoldRatesGrid } from './GoldRatesGrid';
import { LastSyncWidget } from './LastSyncWidget';
import { useAppStore } from '@/lib/store';
import { formatTimestamp, KARAT_PURITY, KARAT_LABELS } from '@/lib/utils';

export function RatesClient() {
  const { rates } = useAppStore();

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={<TrendingUp size={22} style={{ color: '#C9A94A' }} />}
        title="Live UAE Gold Rates"
        subtitle="Real-time prices per gram in AED · Dubai City of Gold"
      >
        <a
          href="https://dubaicityofgold.com"
          target="_blank"
          rel="noopener noreferrer"
          className="ghost-btn flex items-center gap-2 text-xs"
        >
          <ExternalLink size={13} />
          Source
        </a>
      </PageHeader>

      {/* Sync */}
      <LastSyncWidget />

      {/* All karat cards */}
      <GoldRatesGrid />

      {/* Purity reference table */}
      <div className="card">
        <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Karat Purity Reference
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Karat', 'Name', 'Purity %', 'Current Price (AED/g)', 'Change'].map(h => (
                  <th key={h} className="text-left py-2 px-3 text-xs font-semibold"
                    style={{ color: 'var(--text-muted)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(['24K', '22K', '21K', '18K', '14K'] as const).map(karat => {
                const rate = rates?.rates.find(r => r.karat === karat);
                return (
                  <tr
                    key={karat}
                    className="transition-colors"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                  >
                    <td className="py-3 px-3 font-black" style={{ color: '#C9A94A' }}>{karat}</td>
                    <td className="py-3 px-3" style={{ color: 'var(--text-secondary)' }}>
                      {KARAT_LABELS[karat]}
                    </td>
                    <td className="py-3 px-3" style={{ color: 'var(--text-secondary)' }}>
                      {KARAT_PURITY[karat]}%
                    </td>
                    <td className="py-3 px-3 font-semibold tabular-nums"
                      style={{ color: 'var(--text-primary)' }}>
                      {rate ? rate.pricePerGram.toFixed(2) : '—'}
                    </td>
                    <td className="py-3 px-3">
                      {rate ? (
                        <span className={rate.changePercent >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {rate.changePercent >= 0 ? '+' : ''}{rate.changePercent.toFixed(2)}%
                        </span>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rates && (
          <p className="text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
            Last updated: {formatTimestamp(rates.lastUpdated)} · Source: {rates.source}
          </p>
        )}
      </div>
    </div>
  );
}
