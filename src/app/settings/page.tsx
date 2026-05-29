import type { Metadata } from 'next';
import { SettingsClient } from '@/components/features/SettingsClient';

export const metadata: Metadata = {
  title: 'Settings',
};

export default function SettingsPage() {
  return <SettingsClient />;
}
