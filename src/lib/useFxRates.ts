'use client';

import { useEffect } from 'react';
import { useAppStore } from './store';

/**
 * Fetches live FX rates from /api/fx-rates (Frankfurter API) on mount.
 * Refreshes every 60 minutes — Frankfurter updates rates once per trading day.
 * Wire this hook into AppShell so it runs globally.
 */
export function useFetchFxRates() {
  const { setFxRates, setFxLoading, setFxError } = useAppStore();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setFxLoading(true);
      try {
        const res = await fetch('/api/fx-rates');
        const json = await res.json();
        if (!cancelled) {
          if (json.success && json.data) {
            setFxRates(json.data);
          } else {
            setFxError(json.error ?? 'FX rates unavailable');
          }
        }
      } catch (err) {
        if (!cancelled) setFxError('FX fetch failed');
      }
    }

    load();

    // Refresh every 60 minutes
    const interval = setInterval(load, 60 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [setFxRates, setFxLoading, setFxError]);
}
