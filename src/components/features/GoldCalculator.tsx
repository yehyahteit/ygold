'use client';

import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Karat } from '@/types';
import { formatAED, KARAT_LABELS, KARAT_PURITY } from '@/lib/utils';

const KARATS: Karat[] = ['24K', '22K', '21K', '18K', '14K'];

export function GoldCalculator() {
  const { rates, settings } = useAppStore();
  const [grams, setGrams] = useState<string>('');
  const [selectedKarat, setSelectedKarat] = useState<Karat>(settings.preferredKarat);

  const pricePerGram = rates?.rates.find(r => r.karat === selectedKarat)?.pricePerGram ?? 0;
  const gramNum = parseFloat(grams) || 0;
  const result = gramNum * pricePerGram;

  return (
    <div className="card space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: 'rgba(201,169,74,0.12)' }}
        >
          <Calculator size={20} style={{ color: '#C9A94A' }} />
        </div>
        <div>
          <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
            Gold Calculator
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Estimate your gold value in AED
          </p>
        </div>
      </div>

      {/* Karat selector */}
      <div>
        <label className="label">Select Karat</label>
        <div className="grid grid-cols-4 gap-2">
          {KARATS.map(k => (
            <button
              key={k}
              onClick={() => setSelectedKarat(k)}
              className={`py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                selectedKarat === k
                  ? 'text-black'
                  : 'hover:border-yellow-400/30'
              }`}
              style={{
                background: selectedKarat === k
                  ? 'linear-gradient(135deg, #C9A94A, #E8C96B)'
                  : 'var(--bg-card2)',
                border: `1px solid ${selectedKarat === k ? 'transparent' : 'var(--border)'}`,
                color: selectedKarat === k ? '#0A0A0A' : 'var(--text-secondary)',
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
          {KARAT_LABELS[selectedKarat]} · {KARAT_PURITY[selectedKarat]}% pure
        </p>
      </div>

      {/* Grams input */}
      <div>
        <label className="label">Weight (grams)</label>
        <input
          type="number"
          min="0"
          step="0.1"
          placeholder="e.g. 10.5"
          value={grams}
          onChange={e => setGrams(e.target.value)}
          className="input-field"
        />
      </div>

      {/* Rate display */}
      <div
        className="flex items-center justify-between rounded-xl px-4 py-3"
        style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
      >
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Rate ({selectedKarat})
        </span>
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          AED {formatAED(pricePerGram)} / g
        </span>
      </div>

      {/* Result */}
      <div
        className="rounded-xl p-4 text-center"
        style={{
          background: 'linear-gradient(135deg, rgba(201,169,74,0.12), rgba(232,201,107,0.06))',
          border: '1px solid rgba(201,169,74,0.25)',
        }}
      >
        <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
          Estimated Value
        </p>
        <p className="text-3xl font-black tabular-nums gold-text">
          {gramNum > 0 ? formatAED(result) : '—'}
        </p>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>AED</p>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
        * Estimate only. Actual buy/sell prices may differ from dealers.
      </p>
    </div>
  );
}
