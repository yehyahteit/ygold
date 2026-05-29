'use client';

import { ForecastDay } from '@/types';
import { formatAED, formatPercent } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

interface Props {
  day: ForecastDay;
  index: number;
  todayPrice: number;
}

export function ForecastCard({ day, index, todayPrice }: Props) {
  const isPositive = day.changePercent >= 0;
  const confidenceColor =
    day.confidenceLevel >= 80 ? 'text-emerald-400' :
    day.confidenceLevel >= 65 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-3 transition-all duration-300 hover:border-yellow-400/30 animate-slide-up"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border)',
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* Date header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Day {index + 1}
          </p>
          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
            {format(parseISO(day.date), 'EEE, MMM d')}
          </p>
        </div>
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-semibold ${confidenceColor}`}
          style={{ backgroundColor: `${confidenceColor.includes('emerald') ? 'rgba(52,211,153,' : confidenceColor.includes('yellow') ? 'rgba(251,191,36,' : 'rgba(248,113,113,'}0.1)` }}
        >
          {day.confidenceLevel}% conf.
        </span>
      </div>

      {/* Price */}
      <div>
        <span className="text-xl font-black tabular-nums" style={{ color: 'var(--text-primary)' }}>
          {formatAED(day.predictedPrice)}
        </span>
        <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>AED/g</span>
      </div>

      {/* Change */}
      <div className="flex items-center justify-between">
        <span
          className={`text-sm font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}
        >
          {isPositive ? '▲' : '▼'} {formatPercent(day.changePercent)}
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          vs today
        </span>
      </div>

      {/* Range bar */}
      <div>
        <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
          <span>{formatAED(day.lowerBound)}</span>
          <span>{formatAED(day.upperBound)}</span>
        </div>
        <div className="h-1 rounded-full relative overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
          <div
            className="absolute inset-y-0 rounded-full"
            style={{ background: 'linear-gradient(90deg, #C9A94A, #E8C96B)', width: `${day.confidenceLevel}%`, left: '0%' }}
          />
        </div>
        <p className="text-xs mt-1 text-center" style={{ color: 'var(--text-muted)' }}>
          Confidence range
        </p>
      </div>
    </div>
  );
}
