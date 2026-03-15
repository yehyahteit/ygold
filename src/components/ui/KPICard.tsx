'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  value: string;
  subvalue?: string;
  icon?: LucideIcon;
  trend?: 'up' | 'down' | 'stable';
  color?: string;
}

export function KPICard({ label, value, subvalue, icon: Icon, trend, color = '#C9A94A' }: Props) {
  return (
    <div
      className="card-hover rounded-xl p-4 flex items-start gap-4 animate-slide-up"
      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
    >
      {Icon && (
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}18` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium truncate" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p className="text-xl font-black mt-0.5 tabular-nums" style={{ color: 'var(--text-primary)' }}>{value}</p>
        {subvalue && (
          <p
            className={cn(
              'text-xs font-medium mt-0.5',
              trend === 'up'   ? 'text-emerald-400' :
              trend === 'down' ? 'text-red-400'     : 'text-yellow-400',
            )}
          >
            {subvalue}
          </p>
        )}
      </div>
    </div>
  );
}
