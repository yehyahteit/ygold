'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, RefreshCw, Sun, Moon, Globe } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { LastSyncWidget } from '../features/LastSyncWidget';

export function Navbar() {
  const { sidebarOpen, setSidebarOpen, settings, updateSettings } = useAppStore();
  const { t, isRTL } = useTranslation();
  const pathname = usePathname();

  const toggleTheme = () =>
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });

  const toggleLang = () =>
    updateSettings({ language: settings.language === 'en' ? 'ar' : 'en' });

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 sm:px-6 border-b"
      style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', backdropFilter: 'blur(12px)' }}
    >
      {/* Mobile menu toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden p-2 rounded-lg mr-3 transition-colors hover:bg-white/5"
        aria-label="Toggle menu"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 font-bold text-lg select-none">
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center text-black text-sm font-black"
          style={{ background: 'linear-gradient(135deg, #C9A94A, #E8C96B)' }}
        >
          Y
        </span>
        <span className="gold-text text-xl font-black tracking-tight">YGold</span>
      </Link>

      {/* Desktop nav links */}
      <nav className="hidden lg:flex items-center gap-1 ml-8">
        {[
          { href: '/',           label: t('nav.dashboard') },
          { href: '/rates',      label: t('nav.rates')     },
          { href: '/forecast',   label: t('nav.forecast')  },
          { href: '/history',    label: t('nav.history')   },
          { href: '/calculator', label: t('nav.calculator')},
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
              pathname === href
                ? 'text-yellow-400 bg-yellow-400/10'
                : 'hover:bg-white/5',
            )}
            style={{ color: pathname === href ? undefined : 'var(--text-secondary)' }}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* Right side */}
      <div className={cn('flex items-center gap-2 ml-auto', isRTL && 'mr-auto ml-0')}>
        <LastSyncWidget compact />

        {/* Language toggle */}
        <button
          onClick={toggleLang}
          className="ghost-btn flex items-center gap-1.5 text-xs"
          title="Toggle language"
        >
          <Globe size={14} />
          {settings.language === 'en' ? 'عربي' : 'EN'}
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl transition-colors hover:bg-white/5"
          title="Toggle theme"
        >
          {settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
