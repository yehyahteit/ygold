/**
 * Global app state using Zustand.
 * Persists settings to localStorage.
 */
'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GoldRates, FxRates, PriceAlert, UserSettings, Karat } from '@/types';

interface AppState {
  // Live gold rates
  rates: GoldRates | null;
  ratesLoading: boolean;
  ratesError: string | null;
  setRates: (rates: GoldRates) => void;
  setRatesLoading: (loading: boolean) => void;
  setRatesError: (error: string | null) => void;

  // FX rates (Frankfurter)
  fxRates: FxRates | null;
  fxLoading: boolean;
  fxError: string | null;
  setFxRates: (fx: FxRates) => void;
  setFxLoading: (loading: boolean) => void;
  setFxError: (error: string | null) => void;

  // Alerts (client-side list for UI)
  alerts: PriceAlert[];
  addAlert: (alert: PriceAlert) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;

  // Settings
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;

  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  theme: 'dark',
  preferredKarat: '24K',
  notificationsEnabled: false,
  emailAlerts: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Gold rates
      rates: null,
      ratesLoading: false,
      ratesError: null,
      setRates: (rates) => set({ rates, ratesError: null }),
      setRatesLoading: (ratesLoading) => set({ ratesLoading }),
      setRatesError: (ratesError) => set({ ratesError, ratesLoading: false }),

      // FX rates
      fxRates: null,
      fxLoading: false,
      fxError: null,
      setFxRates: (fxRates) => set({ fxRates, fxError: null }),
      setFxLoading: (fxLoading) => set({ fxLoading }),
      setFxError: (fxError) => set({ fxError, fxLoading: false }),

      // Alerts
      alerts: [],
      addAlert: (alert) => set((s) => ({ alerts: [alert, ...s.alerts] })),
      removeAlert: (id) => set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) })),
      toggleAlert: (id) =>
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
        })),

      // Settings
      settings: DEFAULT_SETTINGS,
      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      // UI
      sidebarOpen: false,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: 'ygold-app-state',
      partialize: (state) => ({ settings: state.settings, alerts: state.alerts }),
    }
  )
);

// Selector hooks
export const useSettings = () => useAppStore((s) => s.settings);
export const useRates = () => useAppStore((s) => ({ rates: s.rates, loading: s.ratesLoading, error: s.ratesError }));
export const useFxRates = () => useAppStore((s) => ({ fxRates: s.fxRates, loading: s.fxLoading, error: s.fxError }));
export const useAlerts = () => useAppStore((s) => s.alerts);
export const usePreferredKarat = (): Karat => useAppStore((s) => s.settings.preferredKarat);
