import type { Metadata } from 'next';
import { AlertsClient } from '@/components/features/AlertsClient';

export const metadata: Metadata = {
  title: 'Price Alerts',
  description: 'Set gold price target alerts and watchlist.',
};

export default function AlertsPage() {
  return <AlertsClient />;
}
