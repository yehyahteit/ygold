'use client';

import { useState } from 'react';
import { Bell, Check } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Karat, PriceAlert } from '@/types';
import { generateId } from '@/lib/utils';

const KARATS: Karat[] = ['24K', '22K', '21K', '18K', '14K'];

export function AlertForm() {
  const { addAlert, settings } = useAppStore();
  const [karat, setKarat] = useState<Karat>(settings.preferredKarat);
  const [targetPrice, setTargetPrice] = useState('');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPrice) return;
    setLoading(true);

    const alert: PriceAlert = {
      id: generateId(),
      karat,
      targetPrice: parseFloat(targetPrice),
      direction,
      enabled: true,
      createdAt: new Date().toISOString(),
      email: email || undefined,
    };

    // Optimistic UI update
    addAlert(alert);

    // Also POST to API (fire and forget)
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert),
      });
    } catch { /* continue even if API fails */ }

    setLoading(false);
    setSubmitted(true);
    setTargetPrice('');
    setEmail('');
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: 'rgba(201,169,74,0.12)' }}
        >
          <Bell size={20} style={{ color: '#C9A94A' }} />
        </div>
        <div>
          <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>Set Price Alert</h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Get notified when gold hits your target
          </p>
        </div>
      </div>

      {/* Karat */}
      <div>
        <label className="label">Karat</label>
        <div className="grid grid-cols-4 gap-2">
          {KARATS.map(k => (
            <button
              key={k}
              type="button"
              onClick={() => setKarat(k)}
              className="py-2 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background: karat === k ? 'linear-gradient(135deg, #C9A94A, #E8C96B)' : 'var(--bg-card2)',
                border: `1px solid ${karat === k ? 'transparent' : 'var(--border)'}`,
                color: karat === k ? '#0A0A0A' : 'var(--text-secondary)',
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Direction */}
      <div>
        <label className="label">Alert me when price goes</label>
        <div className="grid grid-cols-2 gap-2">
          {(['above', 'below'] as const).map(d => (
            <button
              key={d}
              type="button"
              onClick={() => setDirection(d)}
              className="py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background: direction === d
                  ? d === 'above' ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)'
                  : 'var(--bg-card2)',
                border: `1px solid ${direction === d ? (d === 'above' ? 'rgba(52,211,153,0.4)' : 'rgba(248,113,113,0.4)') : 'var(--border)'}`,
                color: direction === d ? (d === 'above' ? '#34d399' : '#f87171') : 'var(--text-secondary)',
              }}
            >
              {d === 'above' ? '▲ Above' : '▼ Below'}
            </button>
          ))}
        </div>
      </div>

      {/* Target price */}
      <div>
        <label className="label">Target Price (AED/gram)</label>
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="e.g. 300.00"
          value={targetPrice}
          onChange={e => setTargetPrice(e.target.value)}
          className="input-field"
          required
        />
      </div>

      {/* Email */}
      <div>
        <label className="label">Email (optional)</label>
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="input-field"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !targetPrice}
        className="gold-btn w-full flex items-center justify-center gap-2"
      >
        {submitted ? (
          <><Check size={16} /> Alert Set!</>
        ) : loading ? (
          'Setting Alert...'
        ) : (
          <><Bell size={16} /> Set Alert</>
        )}
      </button>
    </form>
  );
}
