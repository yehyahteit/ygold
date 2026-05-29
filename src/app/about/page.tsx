import type { Metadata } from 'next';
import { Info, Shield, AlertTriangle, FileText } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = {
  title: 'About YGold',
  description: 'About YGold, disclaimer, privacy policy and terms of use.',
};

export default function AboutPage() {
  return (
    <div className="space-y-8 animate-fade-in max-w-3xl">
      <PageHeader
        icon={<Info size={22} style={{ color: '#C9A94A' }} />}
        title="About YGold"
        subtitle="Your premium UAE gold rate dashboard"
      />

      {/* About */}
      <div className="card space-y-3">
        <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>What is YGold?</h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          YGold is a UAE-focused gold rate dashboard that provides live gold prices in AED,
          sourced primarily from Dubai City of Gold. It features 5-day forecasts,
          historical trend analysis, a gold value calculator, and price alerts — all in a
          clean, premium interface optimised for both desktop and mobile.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Our goal is to give UAE residents, investors, and jewellery buyers a trusted,
          fast, and beautiful tool to track the gold market.
        </p>
      </div>

      {/* Data source */}
      <div className="card space-y-3" id="source">
        <div className="flex items-center gap-2">
          <Shield size={18} style={{ color: '#C9A94A' }} />
          <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Data Source</h2>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Live gold rates are sourced from{' '}
          <a
            href="https://dubaicityofgold.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium hover:text-yellow-400 transition-colors underline underline-offset-2"
            style={{ color: '#C9A94A' }}
          >
            Dubai City of Gold
          </a>
          {' '}— the official DJG retail price board. Rates are fetched via a
          headless browser on our backend and cached for performance. If the live
          source is temporarily unavailable, the app falls back to Frankfurter XAU
          spot price and clearly indicates this to users.
        </p>
      </div>

      {/* Disclaimer */}
      <div
        id="disclaimer"
        className="rounded-2xl p-6 space-y-3"
        style={{
          backgroundColor: 'rgba(251,191,36,0.06)',
          border: '1px solid rgba(251,191,36,0.2)',
        }}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-yellow-400" />
          <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
            Important Disclaimer
          </h2>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          The information provided by YGold, including live gold rates, forecasts, and
          historical data, is for informational purposes only. It does not constitute
          financial, investment, or trading advice.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <strong className="text-yellow-400">Forecasts</strong> are algorithmic estimates based
          on recent historical data and simple statistical models. They are NOT predictions
          of future prices. Gold markets are affected by many unpredictable global factors.
          Always consult a qualified financial advisor before making investment decisions.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          YGold is not affiliated with Dubai City of Gold, the UAE government, or any
          gold trading platform.
        </p>
      </div>

      {/* Privacy */}
      <div className="card space-y-3" id="privacy">
        <div className="flex items-center gap-2">
          <FileText size={18} style={{ color: '#C9A94A' }} />
          <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Privacy Policy</h2>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          YGold respects your privacy. We do not sell, share, or trade your personal
          information with third parties. Data stored locally in your browser (settings,
          alerts) remains on your device only.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          If you choose to provide your email address for price alerts, it will be used
          solely to send you the alerts you requested. We do not use it for marketing.
        </p>
        <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
          Last updated: 2024 · This is a placeholder privacy policy. A full legal policy
          should be drafted by a qualified professional before commercial deployment.
        </p>
      </div>

      {/* Terms */}
      <div className="card space-y-3" id="terms">
        <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Terms of Use</h2>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          By using YGold, you agree that the application is provided "as is" without warranty
          of any kind. YGold is not responsible for any trading losses or financial decisions
          made based on information displayed on this platform.
        </p>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Unauthorised scraping, redistribution, or commercial use of data displayed on
          YGold is prohibited.
        </p>
        <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
          Last updated: 2024 · This is a placeholder terms document. Full legal terms
          should be drafted by a qualified professional before commercial deployment.
        </p>
      </div>

      {/* Contact */}
      <div className="card space-y-2">
        <h2 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>Contact</h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          For enquiries, feedback or partnership, contact us at:{' '}
          <a href="mailto:hello@ygold.ae" className="hover:text-yellow-400 transition-colors"
            style={{ color: '#C9A94A' }}>
            hello@ygold.ae
          </a>
        </p>
      </div>
    </div>
  );
}
