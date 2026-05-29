'use client';

import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis,
} from 'recharts';
import { HistoricalDataPoint, Karat } from '@/types';
import { format, parseISO } from 'date-fns';

interface Props {
  data: HistoricalDataPoint[];
  karat: Karat;
  color?: string;
  height?: number;
}

const priceKey = (karat: Karat): keyof HistoricalDataPoint =>
  `price${karat}` as keyof HistoricalDataPoint;

export function MiniTrendChart({ data, karat, color = '#C9A94A', height = 80 }: Props) {
  const key = priceKey(karat);
  const chartData = data.map(d => ({
    date: d.date,
    price: d[key] as number,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${karat}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0}   />
          </linearGradient>
        </defs>
        <XAxis dataKey="date" hide />
        <Tooltip
          contentStyle={{
            backgroundColor: '#111',
            border: '1px solid #222',
            borderRadius: '8px',
            fontSize: '12px',
            color: '#fff',
          }}
          formatter={(v: number) => [`AED ${v.toFixed(2)}`, karat]}
          labelFormatter={(l: string) => format(parseISO(l), 'dd MMM')}
        />
        <Area
          type="monotone"
          dataKey="price"
          stroke={color}
          strokeWidth={2}
          fill={`url(#grad-${karat})`}
          dot={false}
          activeDot={{ r: 4, fill: color }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
