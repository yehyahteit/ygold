'use client';

import { useState } from 'react';
import { Settings, Check, Sun, Moon, Globe, Bell } from 'lucide-react';
import { PageHeader } from '../ui/PageHeader';
import { useAppStore } from '@/lib/store';
import { Karat } from '@/types';

const KARATS: Karat[] = ['24K', '22K', '21K', '18K', '14K'];

export function SettingsClient() {
  const { settings, updateSettings } = useAppStore();
  const [saved, setSaved] = useState(false);
  const [email, setEmail] = useState(settings.email ?? '');

  const save = () => {
    updateSettings({ email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const row = (label: string, children: React.ReactNode) => (
    <div
      className="flex items-center justify-between py-4"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>
      <div>{children}</div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader icon={<Settings size={22} style={{ color: '#C9A94A' }} />} title="Settings" subtitle="Personalise your YGold experience" />

      <div className="max-w-lg card space-y-0 divide-y divide-gray-800">
        {/* Language */}
        {row('Language', (
          <div className="flex gap-2">
            {(['en', 'ar'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => updateSettings({ language: lang })}
                className="px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{
                  background: settings.language === lang ? 'linear-gradient(135deg, #C9A94A, #E8C96B)' : 'var(--bg-card2)',
                  border: `1px solid ${settings.language === lang ? 'transparent' : 'var(--border)'}`,
                  color: settings.language === lang ? '#0A0A0A' : 'var(--text-secondary)',
                }}
              >
                {lang === 'en' ? '🇬🇧 English' : '🇦🇪 عربي'}
              </button>
            ))}
          </div>
        ))}

        {/* Theme */}
        {row('Theme', (
          <div className="flex gap-2">
            {(['dark', 'light'] as const).map(theme => (
              <button
                key={theme}
                onClick={() => updateSettings({ theme })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{
                  background: settings.theme === theme ? 'linear-gradient(135deg, #C9A94A, #E8C96B)' : 'var(--bg-card2)',
                  border: `1px solid ${settings.theme === theme ? 'transparent' : 'var(--border)'}`,
                  color: settings.theme === theme ? '#0A0A0A' : 'var(--text-secondary)',
                }}
              >
                {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        ))}

        {/* Preferred karat */}
        {row('Preferred Karat', (
          <div className="flex gap-2">
            {KARATS.map(k => (
              <button
                key={k}
                onClick={() => updateSettings({ preferredKarat: k })}
                className="px-2.5 py-1 rounded-lg text-sm font-semibold transition-all duration-200"
                style={{
                  background: settings.preferredKarat === k ? 'linear-gradient(135deg, #C9A94A, #E8C96B)' : 'var(--bg-card2)',
                  border: `1px solid ${settings.preferredKarat === k ? 'transparent' : 'var(--border)'}`,
                  color: settings.preferredKarat === k ? '#0A0A0A' : 'var(--text-secondary)',
                }}
              >
                {k}
              </button>
            ))}
          </div>
        ))}

        {/* Browser notifications */}
        {row('Browser Notifications', (
          <button
            onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
              settings.notificationsEnabled ? '' : 'bg-gray-600'
            }`}
            style={{ backgroundColor: settings.notificationsEnabled ? '#C9A94A' : undefined }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        ))}

        {/* Email alerts */}
        {row('Email Alerts', (
          <button
            onClick={() => updateSettings({ emailAlerts: !settings.emailAlerts })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200`}
            style={{ backgroundColor: settings.emailAlerts ? '#C9A94A' : '#4B5563' }}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                settings.emailAlerts ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        ))}

        {/* Email field */}
        <div className="py-4">
          <label className="label">Your Email (for alerts)</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      <div className="max-w-lg">
        <button
          onClick={save}
          className="gold-btn flex items-center gap-2"
        >
          {saved ? <><Check size={16} /> Saved!</> : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
