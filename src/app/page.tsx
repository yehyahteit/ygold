/**
 * Dashboard — YGold Home Page
 */
import type { Metadata } from 'next';
import { DashboardClient } from '@/components/features/DashboardClient';

export const metadata: Metadata = {
  title: 'Dashboard – Live UAE Gold Rates',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
