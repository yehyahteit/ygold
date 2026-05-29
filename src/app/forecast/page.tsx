import type { Metadata } from 'next';
import { ForecastClient } from '@/components/features/ForecastClient';

export const metadata: Metadata = {
  title: '5-Day Gold Price Forecast',
  description: 'AI-assisted 5-day UAE gold price forecast with confidence intervals.',
};

export default function ForecastPage() {
  return <ForecastClient />;
}
