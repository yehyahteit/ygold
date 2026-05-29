'use client';

import { useFxRates } from '@/lib/store';

const STRIP_CURRENCIES = [
  { code: 'USD', symbol: '$'  },
  { code: 'EUR', symbol: '€'  },
  { code: 'GBP', symbol: '£'  },
  { code: 'SAR', symbol: 'SR' },
];

interface Props {
  /** AED amount to convert — typically the live 24K price per gram */
  aedAmount: number;
}

/**
 * Compact horizontal strip showing the given AED amount in major currencies.
 * Uses live FX rates from Frankfurter via the store.
 */
export function FxStrip({ aedAmount }: Props) {
  const { fxRates, loading } = useFxRates();

  if (loading && !fxRates) {
    return (
      <div className="flex items-center gap-2 mt-3">
        {STRIP_CURRENCIES.map(({ code }) => (
          <div
            key={code}
            className="h-6 w-20 rounded-md animate-pulse"
            style={{ backgroundColor: 'rgba(201,169,74,0.08)' }}
          />
        ))}
      </div>
    );
  }

  if (!fxRates) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mt-3">
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>1g =</span>
      {STRIP_CURRENCIES.map(({ code, symbol }) => {
        const rate = fxRates.rates[code];
        if (!rate) return null;
        const converted = (aedAmount * rate).toFixed(2);
        return (
          <span
            key={code}
            className="text-xs font-semibold px-2 py-0.5 rounded-md"
            style={{
              backgroundColor: 'rgba(201,169,74,0.08)',
              border: '1px solid rgba(201,169,74,0.15)',
              color: 'var(--text-secondary)',
            }}
          >
            {symbol}{converted} {code}
          </span>
        );
      })}
      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
        · FX: {fxRates.date}
      </span>
    </div>
  );
}
