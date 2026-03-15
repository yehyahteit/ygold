'use client';

import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { formatTimestamp } from '@/lib/utils';
import { GoldRates } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  compact?: boolean;
}

export function LastSyncWidget({ compact = false }: Props) {
  const { rates, ratesLoading, setRates, setRatesLoading, setRatesError } = useAppStore();
  const [spinning, setSpinning] = useState(false);

  const fetchRates = useCallback(async (forceRefresh = false) => {
    setRatesLoading(true);
    setSpinning(true);
    try {
      const url = `/api/gold-rates${forceRefresh ? '?refresh=true' : ''}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) {
        setRates(json.data as GoldRates);
      } else {
        setRatesError(json.error ?? 'Failed to fetch rates');
      }
    } catch {
      setRatesError('Network error. Please check your connection.');
    } finally {
      setRatesLoading(false);
      setTimeout(() => setSpinning(false), 600);
    }
  }, [setRates, setRatesLoading, setRatesError]);

  // Initial fetch on mount
  useEffect(() => {
    if (!rates) fetchRates();
    // Auto-refresh every 5 minutes
    const interval = setInterval(() => fetchRates(), 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchRates, rates]);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {rates ? (
          <Wifi size={14} className="text-emerald-400" />
        ) : (
          <WifiOff size={14} className="text-red-400" />
        )}
        <button
          onClick={() => fetchRates(true)}
          disabled={ratesLoading}
          className="p-1.5 rounded-lg hover:bg-white/5 transition-colors disabled:opacity-50"
          title="Refresh rates"
        >
          <RefreshCw size={14} className={cn('transition-transform', spinning && 'animate-spin')} />
        </button>
      </div>
    );
  }

  return (
    <div
      className="flex items-center justify-between rounded-xl px-4 py-3"
      style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
    >
      <div className="flex items-center gap-3">
        {rates?.isMock ? (
          <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
        ) : (
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        )}
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Last sync
          </p>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {rates ? formatTimestamp(rates.lastUpdated) : 'Never'}
          </p>
        </div>
        {rates?.isMock && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-400/10 text-yellow-400 font-medium">
            Estimated
          </span>
        )}
      </div>

      <button
        onClick={() => fetchRates(true)}
        disabled={ratesLoading}
        className="gold-btn flex items-center gap-2 py-2 px-4 text-xs"
      >
        <RefreshCw size={14} className={cn(spinning && 'animate-spin')} />
        {ratesLoading ? 'Refreshing...' : 'Refresh'}
      </button>
    </div>
  );
}
