'use client';

import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { HistoricalDataPoint, Karat } from '@/types';
import { format, parseISO } from 'date-fns';

interface Props {
  data: HistoricalDataPoint[];
}

const KARAT_COLORS: Record<Karat, string> = {
  '24K': '#C9A94A',
  '22K': '#E8C96B',
  '21K': '#9CA3AF',
  '18K': '#6B7280',
  '14K': '#A78BFA',
};

type Period = '7d' | '30d' | '90d';

export function HistoryChart({ data }: Props) {
  const [period, setPeriod] = useState<Period>('30d');
  const [activeKarats, setActiveKarats] = useState<Set<Karat>>(new Set(['24K', '22K']));

  const periodDays: Record<Period, number> = { '7d': 7, '30d': 30, '90d': 90 };
  const sliced = data.slice(-periodDays[period]);

  const toggleKarat = (k: Karat) => {
    setActiveKarats(prev => {
      const next = new Set(prev);
      if (next.has(k)) { if (next.size > 1) next.delete(k); }
      else next.add(k);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Period buttons */}
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
              style={{
                background: period === p ? 'linear-gradient(135deg, #C9A94A, #E8C96B)' : 'var(--bg-card2)',
                border: `1px solid ${period === p ? 'transparent' : 'var(--border)'}`,
                color: period === p ? '#0A0A0A' : 'var(--text-secondary)',
              }}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Karat toggles */}
        <div className="flex gap-2">
          {((['24K', '22K', '21K', '18K', '14K'] as Karat[])).map(k => (
            <button
              key={k}
              onClick={() => toggleKarat(k)}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200"
              style={{
                backgroundColor: activeKarats.has(k) ? `${KARAT_COLORS[k]}22` : 'var(--bg-card2)',
                border: `1px solid ${activeKarats.has(k) ? KARAT_COLORS[k] : 'var(--border)'}`,
                color: activeKarats.has(k) ? KARAT_COLORS[k] : 'var(--text-muted)',
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={sliced} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="date"
            tickFormatter={d => format(parseISO(d), period === '7d' ? 'EEE' : 'dd MMM')}
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => `${v}`}
            width={50}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#111',
              border: '1px solid #222',
              borderRadius: '10px',
              fontSize: '12px',
            }}
            labelFormatter={(l: string) => format(parseISO(l), 'dd MMM yyyy')}
            formatter={(v: number, name: string) => [`AED ${v.toFixed(2)}`, name]}
          />
          {((['24K', '22K', '21K', '18K', '14K'] as Karat[])).map(k =>
            activeKarats.has(k) ? (
              <Line
                key={k}
                type="monotone"
                dataKey={`price${k}`}
                name={k}
                stroke={KARAT_COLORS[k]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: KARAT_COLORS[k] }}
              />
            ) : null
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
