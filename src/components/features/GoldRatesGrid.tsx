'use client';

import { useAppStore } from '@/lib/store';
import { GoldRateCard } from './GoldRateCard';
import { LoadingState } from '../ui/LoadingState';
import { ErrorState } from '../ui/ErrorState';
import { Karat } from '@/types';

interface Props {
  featuredKarat?: Karat;
  compact?: boolean;
}

export function GoldRatesGrid({ featuredKarat = '24K', compact = false }: Props) {
  const { rates, ratesLoading, ratesError } = useAppStore();

  if (ratesLoading && !rates) return <LoadingState message="Fetching live gold rates..." />;
  if (ratesError && !rates) return <ErrorState message={ratesError} />;
  if (!rates) return null;

  return (
    <div className="space-y-4">
      {rates.isMock && (
        <div
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm"
          style={{
            backgroundColor: 'rgba(251,191,36,0.08)',
            border: '1px solid rgba(251,191,36,0.2)',
            color: '#fbbf24',
          }}
        >
          <span>⚠</span>
          <span>Live data unavailable — showing estimated rates. Source: Dubai City of Gold.</span>
        </div>
      )}

      <div className={`grid gap-4 ${compact ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5'}`}>
        {rates.rates.map((rate) => (
          <GoldRateCard
            key={rate.karat}
            rate={rate}
            featured={rate.karat === featuredKarat}
            compact={compact}
          />
        ))}
      </div>
    </div>
  );
}
