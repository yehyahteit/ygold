/**
 * fxService.ts
 * ──────────────────────────────────────────────────────────────────────────────
 * Provides FX rates for AED currency conversion.
 *
 * AED is pegged to USD at a fixed rate (3.6725) set by the UAE Central Bank.
 * Other rates use reliable approximations updated periodically.
 * No external API calls — fully offline, zero dependencies.
 */

import { FxRates } from '@/types';

// ── AED conversion rates ──────────────────────────────────────────────────────
// AED is officially pegged to USD: 1 USD = 3.6725 AED (fixed since 1997)
// Other rates: 1 AED = X foreign currency units
const STATIC_RATES: FxRates = {
  base: 'AED',
  rates: {
    USD: 1 / 3.6725,   // 0.2723 — official peg
    EUR: 1 / 4.02,     // approx May 2026
    GBP: 1 / 4.67,     // approx May 2026
    SAR: 1 / 0.98,     // approx (SAR also loosely pegged to USD)
    INR: 1 / 0.044,    // approx May 2026
    JPY: 1 / 0.024,    // approx May 2026
    CHF: 1 / 4.15,     // approx May 2026
  },
  date: '2026-05-29',
  fetchedAt: new Date().toISOString(),
};

export async function fetchFxRates(): Promise<FxRates> {
  return { ...STATIC_RATES, fetchedAt: new Date().toISOString() };
}
