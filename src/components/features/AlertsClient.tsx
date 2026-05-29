'use client';

import { Bell, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { PageHeader } from '../ui/PageHeader';
import { AlertForm } from './AlertForm';
import { useAppStore } from '@/lib/store';
import { formatAED } from '@/lib/utils';

export function AlertsClient() {
  const { alerts, removeAlert, toggleAlert, rates } = useAppStore();

  const checkTriggered = (id: string) => {
    const alert = alerts.find(a => a.id === id);
    if (!alert || !rates) return false;
    const currentPrice = rates.rates.find(r => r.karat === alert.karat)?.pricePerGram;
    if (!currentPrice) return false;
    return alert.direction === 'above'
      ? currentPrice >= alert.targetPrice
      : currentPrice <= alert.targetPrice;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={<Bell size={22} style={{ color: '#C9A94A' }} />}
        title="Price Alerts"
        subtitle="Get notified when gold reaches your target price"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Alert form */}
        <AlertForm />

        {/* Alerts list */}
        <div className="space-y-4">
          <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
            Active Alerts ({alerts.filter(a => a.enabled).length})
          </h3>

          {alerts.length === 0 ? (
            <div
              className="rounded-2xl p-8 text-center"
              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              <Bell size={32} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-muted)' }} />
              <p style={{ color: 'var(--text-muted)' }}>No alerts set yet.</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                Use the form to set your first price alert.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map(alert => {
                const triggered = checkTriggered(alert.id);
                return (
                  <div
                    key={alert.id}
                    className="rounded-xl p-4 flex items-start justify-between gap-3"
                    style={{
                      backgroundColor: triggered ? 'rgba(52,211,153,0.06)' : 'var(--bg-card)',
                      border: `1px solid ${triggered ? 'rgba(52,211,153,0.3)' : alert.enabled ? 'var(--border)' : 'rgba(255,255,255,0.05)'}`,
                      opacity: alert.enabled ? 1 : 0.5,
                    }}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-xs font-black px-2 py-0.5 rounded"
                          style={{ backgroundColor: 'rgba(201,169,74,0.15)', color: '#C9A94A' }}
                        >
                          {alert.karat}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded ${alert.direction === 'above' ? 'text-emerald-400' : 'text-red-400'}`}
                          style={{ backgroundColor: alert.direction === 'above' ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)' }}
                        >
                          {alert.direction === 'above' ? '▲ Above' : '▼ Below'} AED {formatAED(alert.targetPrice)}
                        </span>
                        {triggered && (
                          <span className="text-xs font-semibold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded">
                            ✓ Triggered
                          </span>
                        )}
                        {!alert.enabled && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded"
                            style={{ color: 'var(--text-muted)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                            Paused
                          </span>
                        )}
                      </div>
                      {alert.email && (
                        <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
                          → {alert.email}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleAlert(alert.id)}
                        className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                        title={alert.enabled ? 'Pause alert' : 'Enable alert'}
                      >
                        {alert.enabled
                          ? <ToggleRight size={18} className="text-emerald-400" />
                          : <ToggleLeft size={18} style={{ color: 'var(--text-muted)' }} />}
                      </button>
                      <button
                        onClick={() => removeAlert(alert.id)}
                        className="p-1.5 rounded-lg hover:bg-red-400/10 transition-colors text-red-400 hover:text-red-300"
                        title="Delete alert"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Browser notification hint */}
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: 'var(--bg-card2)', border: '1px solid var(--border)' }}
          >
            <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              Browser Notifications
            </p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Enable browser notifications in Settings to receive alerts even when
              the tab is in the background. Email alerts available when configured.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
