'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, TrendingUp, BarChart2, Clock, Calculator,
  Bell, Settings, Info, ChevronRight,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/',           icon: LayoutDashboard, key: 'nav.dashboard'  },
  { href: '/rates',      icon: TrendingUp,      key: 'nav.rates'      },
  { href: '/forecast',   icon: ChevronRight,    key: 'nav.forecast'   },
  { href: '/history',    icon: BarChart2,        key: 'nav.history'    },
  { href: '/calculator', icon: Calculator,      key: 'nav.calculator' },
  { href: '/alerts',     icon: Bell,            key: 'nav.alerts'     },
  { href: '/settings',   icon: Settings,        key: 'nav.settings'   },
  { href: '/about',      icon: Info,            key: 'nav.about'      },
];

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const { t, isRTL } = useTranslation();
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={cn(
          'fixed top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r flex flex-col pt-4 pb-6 transition-transform duration-300',
          'lg:translate-x-0 lg:static lg:flex',
          isRTL ? 'right-0' : 'left-0',
          sidebarOpen ? 'translate-x-0' : isRTL ? 'translate-x-full' : '-translate-x-full',
        )}
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border)',
          overflowY: 'auto',
        }}
      >
        {/* Nav items */}
        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map(({ href, icon: Icon, key }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                  active
                    ? 'text-yellow-400 border gold-border'
                    : 'hover:bg-white/5',
                )}
                style={{
                  color: active ? undefined : 'var(--text-secondary)',
                  backgroundColor: active ? 'rgba(201,169,74,0.08)' : undefined,
                  borderColor: active ? 'rgba(201,169,74,0.2)' : 'transparent',
                  border: active ? '1px solid rgba(201,169,74,0.2)' : '1px solid transparent',
                }}
              >
                <Icon
                  size={18}
                  className={cn(
                    'transition-colors',
                    active ? 'text-yellow-400' : 'group-hover:text-yellow-400/70',
                  )}
                  style={{ color: active ? undefined : 'var(--text-muted)' }}
                />
                <span>{t(key)}</span>
                {active && (
                  <span
                    className="ml-auto w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: '#C9A94A' }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer promo */}
        <div className="px-3 mt-4">
          <div
            className="rounded-xl p-4 text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(201,169,74,0.12), rgba(232,201,107,0.06))',
              border: '1px solid rgba(201,169,74,0.2)',
            }}
          >
            <p className="text-xs font-semibold" style={{ color: '#C9A94A' }}>
              YGold Premium
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Real-time UAE gold data
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
