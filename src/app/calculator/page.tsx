import type { Metadata } from 'next';
import { GoldCalculator } from '@/components/features/GoldCalculator';
import { PageHeader } from '@/components/ui/PageHeader';
import { Calculator } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Gold Calculator',
  description: 'Calculate your gold value in AED instantly.',
};

export default function CalculatorPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={<Calculator size={22} style={{ color: '#C9A94A' }} />}
        title="Gold Calculator"
        subtitle="Estimate the AED value of your gold by weight and karat"
      />
      <div className="max-w-md">
        <GoldCalculator />
      </div>
      <div className="card max-w-md">
        <h3 className="font-bold mb-3" style={{ color: 'var(--text-primary)' }}>How It Works</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Enter the weight in grams and select the karat of your gold item.
          The calculator uses the latest live rate from Dubai City of Gold
          to estimate the melt value.
        </p>
        <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Note: This is the melt/spot value. Dealers add a premium or apply a
          buyback discount, so actual prices will vary.
        </p>
      </div>
    </div>
  );
}
