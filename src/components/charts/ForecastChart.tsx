'use client';

import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { ForecastDay, HistoricalDataPoint, Karat } from '@/types';
import { format, parseISO } from 'date-fns';

interface Props {
  history: HistoricalDataPoint[];
  forecast: ForecastDay[];
  karat: Karat;
}

const PRICE_KEY: Record<Karat, keyof HistoricalDataPoint> = {
  '24K': 'price24K',
  '22K': 'price22K',
  '21K': 'price21K',
  '18K': 'price18K',
  '14K': 'price14K',
};

export function ForecastChart({ history, forecast, karat }: Props) {
  const historySlice = history.slice(-14);
  const key = PRICE_KEY[karat];

  const historicalPoints = historySlice.map(d => ({
    date: d.date,
    actual: d[key] as number,
    predicted: undefined as number | undefined,
    lower: undefined as number | undefined,
    upper: undefined as number | undefined,
    isForecast: false,
  }));

  const forecastPoints = forecast.map(f => ({
    date: f.date,
    actual: undefined as number | undefined,
    predicted: f.predictedPrice,
    lower: f.lowerBound,
    upper: f.upperBound,
    isForecast: true,
  }));

  const data = [...historicalPoints, ...forecastPoints];
  const todayLine = historicalPoints[historicalPoints.length - 1]?.date;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
        <XAxis
          dataKey="date"
          tickFormatter={d => format(parseISO(d), 'dd MMM')}
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={50}
        />
        <Tooltip
          contentStyle={{ backgroundColor: '#111', border: '1px solid #222', borderRadius: '10px', fontSize: 12 }}
          labelFormatter={(l: string) => format(parseISO(l), 'dd MMM yyyy')}
          formatter={(v: number | undefined, name: string) =>
            v !== undefined ? [`AED ${v.toFixed(2)}`, name] : ['-', name]
          }
        />

        {/* Confidence band */}
        <Area
          type="monotone"
          dataKey="upper"
          stroke="none"
          fill="rgba(201,169,74,0.1)"
          legendType="none"
          name="Upper bound"
        />
        <Area
          type="monotone"
          dataKey="lower"
          stroke="none"
          fill="var(--bg)"
          legendType="none"
          name="Lower bound"
        />

        {/* Historical line */}
        <Line
          type="monotone"
          dataKey="actual"
          stroke="#C9A94A"
          strokeWidth={2}
          dot={false}
          name="Actual"
          activeDot={{ r: 4 }}
        />

        {/* Forecast line */}
        <Line
          type="monotone"
          dataKey="predicted"
          stroke="#E8C96B"
          strokeWidth={2}
          strokeDasharray="6 3"
          dot={false}
          name="Forecast"
          activeDot={{ r: 4 }}
        />

        {/* Today marker */}
        {todayLine && (
          <ReferenceLine
            x={todayLine}
            stroke="rgba(255,255,255,0.15)"
            strokeDasharray="4 4"
            label={{ value: 'Today', fill: 'var(--text-muted)', fontSize: 10, position: 'top' }}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
