/**
 * Live Gold Rates Page
 */
import type { Metadata } from 'next';
import { RatesClient } from '@/components/features/RatesClient';

export const metadata: Metadata = {
  title: 'Live UAE Gold Rates',
  description: 'Live 24K, 22K, 21K, 18K gold prices per gram in AED from Dubai City of Gold.',
};

export default function RatesPage() {
  return <RatesClient />;
}
