import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: {
    default: 'YGold – Live UAE Gold Rates & Forecast',
    template: '%s | YGold',
  },
  description:
    'Real-time Dubai gold prices in AED. Live 24K, 22K, 21K and 18K rates from Dubai City of Gold, plus 5-day AI-powered forecast, historical trends and gold calculator.',
  keywords: ['gold price UAE', 'gold rate Dubai', 'AED gold price', '24k gold price', 'Dubai gold souk', 'gold forecast'],
  authors: [{ name: 'YGold' }],
  creator: 'YGold',
  openGraph: {
    type: 'website',
    locale: 'en_AE',
    url: 'https://ygold.ae',
    title: 'YGold – Live UAE Gold Rates & Forecast',
    description: 'Real-time Dubai gold prices in AED with 5-day forecast and historical trends.',
    siteName: 'YGold',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YGold – Live UAE Gold Rates',
    description: 'Real-time Dubai gold prices in AED with 5-day forecast.',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#C9A94A',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
        <Analytics />
      </body>
    </html>
  );
}
