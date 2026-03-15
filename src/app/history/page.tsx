import type { Metadata } from 'next';
import { HistoryClient } from '@/components/features/HistoryClient';

export const metadata: Metadata = {
  title: 'Gold Price History',
  description: 'UAE gold price historical trends - 7, 30, 90 day charts.',
};

export default function HistoryPage() {
  return <HistoryClient />;
}
