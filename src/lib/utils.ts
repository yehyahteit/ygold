import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';
import { Karat, Trend, TrendLabel } from '@/types';

/** Tailwind class merger */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format AED price with 2 decimal places */
export function formatAED(value: number): string {
  return new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Format a percent change with sign */
export function formatPercent(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

/** Format ISO timestamp to human-readable */
export function formatTimestamp(iso: string): string {
  try {
    return format(parseISO(iso), 'dd MMM yyyy, HH:mm');
  } catch {
    return iso;
  }
}

/** Trend label → colour class */
export function trendColor(trend: Trend | TrendLabel): string {
  if (trend === 'up' || trend === 'bullish') return 'text-emerald-400';
  if (trend === 'down' || trend === 'bearish') return 'text-red-400';
  return 'text-yellow-400';
}

/** Trend label → bg colour class */
export function trendBgColor(trend: Trend | TrendLabel): string {
  if (trend === 'up' || trend === 'bullish') return 'bg-emerald-400/10 text-emerald-400';
  if (trend === 'down' || trend === 'bearish') return 'bg-red-400/10 text-red-400';
  return 'bg-yellow-400/10 text-yellow-400';
}

/** Trend → arrow symbol */
export function trendArrow(trend: Trend): string {
  if (trend === 'up') return '▲';
  if (trend === 'down') return '▼';
  return '●';
}

/** Calculate value for X grams at karat purity */
export function calculateGoldValue(grams: number, pricePerGram: number): number {
  return grams * pricePerGram;
}

/** Karat purity factor (for display) */
export const KARAT_PURITY: Record<Karat, number> = {
  '24K': 99.9,
  '22K': 91.6,
  '21K': 87.5,
  '18K': 75.0,
  '14K': 58.5,
};

/** Karat labels for display */
export const KARAT_LABELS: Record<Karat, string> = {
  '24K': '24 Karat (Pure)',
  '22K': '22 Karat',
  '21K': '21 Karat',
  '18K': '18 Karat',
  '14K': '14 Karat',
};

/** Debounce utility */
export function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

/** Generate a simple unique ID */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
