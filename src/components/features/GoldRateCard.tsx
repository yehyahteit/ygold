'use client';

import { KaratRate } from '@/types';
import { formatAED, formatPercent, trendArrow, KARAT_PURITY } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface Props {
  rate: KaratRate;
  featured?: boolean;
  compact?: boolean;
}

export function GoldRateCard({ rate, featured = false, compact = false }: Props) {
  const { karat, pricePerGram, trend, changePercent, previousPrice } = rate;

  const trendClass =
    trend === 'up'   ? 'badge-up'    :
    trend === 'down' ? 'badge-down'  : 'badge-stable';

  const borderStyle =
    featured
      ? { border: '1px solid rgba(201,169,74,0.4)', boxShadow: '0 0 24px rgba(201,169,74,0.12)' }
      : { border: '1px solid var(--border)' };

  return (
    <div
      className={cn(
        'rounded-2xl p-5 flex flex-col gap-3 transition-all duration-300 hover:shadow-gold cursor-default animate-slide-up',
        compact ? 'p-4' : 'p-5',
      )}
      style={{ backgroundColor: 'var(--bg-card)', ...borderStyle }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            {featured && (
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#C9A94A' }}
              />
            )}
            <span
              className={cn('font-black', featured ? 'text-2xl gold-text' : 'text-lg font-bold')}
              style={{ color: featured ? undefined : 'var(--text-primary)' }}
            >
              {karat}
            </span>
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {KARAT_PURITY[karat]}% pure
          </p>
        </div>

        <span className={trendClass}>
          {trendArrow(trend)} {trend.charAt(0).toUpperCase() + trend.slice(1)}
        </span>
      </div>

      {/* Price */}
      <div>
        <div className="flex items-baseline gap-1">
          <span
            className={cn('font-black tabular-nums', featured ? 'text-3xl gold-text' : 'text-2xl')}
            style={{ color: featured ? undefined : 'var(--text-primary)' }}
          >
            {formatAED(pricePerGram)}
          </span>
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            AED/g
          </span>
        </div>

        {!compact && (
          <div className="flex items-center gap-2 mt-1">
            <span
              className={cn(
                'text-sm font-semibold',
                changePercent > 0 ? 'text-emerald-400' :
                changePercent < 0 ? 'text-red-400' : 'text-yellow-400',
              )}
            >
              {formatPercent(changePercent)}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              vs prev. AED {formatAED(previousPrice)}
            </span>
          </div>
        )}
      </div>

      {/* Bottom bar */}
      {featured && (
        <div
          className="h-0.5 rounded-full"
          style={{ background: 'linear-gradient(90deg, #C9A94A, #E8C96B, transparent)' }}
        />
      )}
    </div>
  );
}
