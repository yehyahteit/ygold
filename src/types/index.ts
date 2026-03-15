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
