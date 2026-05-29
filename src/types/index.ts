export * from './gold';

export type Language = 'en' | 'ar';
export type Theme = 'dark' | 'light';

export interface UserSettings {
  language: Language;
  theme: Theme;
  preferredKarat: import('./gold').Karat;
  notificationsEnabled: boolean;
  emailAlerts: boolean;
  email?: string;
}

/** Live FX rates with AED as base, sourced from Frankfurter API */
export interface FxRates {
  base: 'AED';
  /** Units of that currency per 1 AED */
  rates: Record<string, number>;
  date: string;       // YYYY-MM-DD — trading day these rates apply to
  fetchedAt: string;  // ISO timestamp of when we fetched
}
