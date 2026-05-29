'use client';

import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';

export function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t mt-auto py-6 px-6"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)' }}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
        style={{ color: 'var(--text-muted)' }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-5 h-5 rounded flex items-center justify-center text-black text-xs font-black"
            style={{ background: 'linear-gradient(135deg, #C9A94A, #E8C96B)' }}
          >
            Y
          </span>
          <span>© {year} YGold. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/about" className="hover:text-yellow-400 transition-colors">
            About
          </Link>
          <Link href="/about#privacy" className="hover:text-yellow-400 transition-colors">
            Privacy
          </Link>
          <Link href="/about#terms" className="hover:text-yellow-400 transition-colors">
            Terms
          </Link>
          <Link href="/about#disclaimer" className="hover:text-yellow-400 transition-colors">
            Disclaimer
          </Link>
        </div>

        <p className="text-center sm:text-right" style={{ color: 'var(--text-muted)' }}>
          Data sourced from{' '}
          <a
            href="https://dubaicityofgold.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-yellow-400 transition-colors"
          >
            Dubai City of Gold
          </a>
          . Not financial advice.
        </p>
      </div>
    </footer>
  );
}
