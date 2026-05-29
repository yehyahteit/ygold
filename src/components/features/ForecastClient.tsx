'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, Info } from 'lucide-react';
import { PageHeader } from '../ui/PageHeader';
import { ForecastCard } from './ForecastCard';
import { ForecastChart } from '../charts/ForecastChart';
import { LoadingState } from '../ui/LoadingState';
import { ErrorState } from '../ui/ErrorState';
import { useAppStore } from '@/lib/store';
import { ForecastDay, Karat, HistoricalDataPoint } from '@/types';
import { generateMockHistory } from '@/lib/mockData';

const KARATS: Karat[] = ['24K', '22K', '21K', '18K', '14K'];

export function ForecastClient() {
  const { rates } = useAppStore();
  const [selectedKarat, setSelectedKarat] = useState<Karat>('24K');
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [basisDesc, setBasisDesc] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [history] = useState<HistoricalDataPoint[]>(generateMockHistory(30));

  const fetchForecast = async (karat: Karat) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/forecast?karat=${karat}`);
      const json = await res.json();
      if (json.success) {
        setForecast(json.data.forecast);
        setBasisDesc(json.data.basisDescription);
      } else {
        setError(json.error);
      }
    } catch {
      setError('Failed to load forecast. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchForecast(selectedKarat); }, [selectedKarat]);

  const todayPrice = rates?.rates.find(r => r.karat === selectedKarat)?.pricePerGram ?? 0;

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        icon={<TrendingUp size={22} style={{ color: '#C9A94A' }} />}
        title="5-Day Price Forecast"
        subtitle="AI-assisted gold price projection with confidence ranges"
      />

      {/* Disclaimer */}
      <div
        className="flex gap-3 rounded-xl px-4 py-3"
        style={{ backgroundColor: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.2)' }}
      >
        <Info size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          <strong className="text-yellow-400">Disclaimer:</strong>{' '}
          Forecasts are estimates only and do not constitute financial advice.
          Past performance does not guarantee future results.
        </p>
      </div>

      {/* Karat selector */}
      <div>
        <p className="label">Select Karat for Forecast</p>
        <div className="flex gap-2 flex-wrap">
          {KARATS.map(k => (
            <button
              key={k}
              onClick={() => setSelectedKarat(k)}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background: selectedKarat === k ? 'linear-gradient(135deg, #C9A94A, #E8C96B)' : 'var(--bg-card)',
                border: `1px solid ${selectedKarat === k ? 'transparent' : 'var(--border)'}`,
                color: selectedKarat === k ? '#0A0A0A' : 'var(--text-secondary)',
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* Forecast + Chart */}
      {loading ? (
        <LoadingState message="Generating forecast..." rows={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchForecast(selectedKarat)} />
      ) : (
        <>
          {/* Forecast cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {forecast.map((day, i) => (
              <ForecastCard key={day.date} day={day} index={i} todayPrice={todayPrice} />
            ))}
          </div>

          {/* Chart */}
          <div className="card">
            <h3 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Historical + Forecast Chart ({selectedKarat})
            </h3>
            <ForecastChart history={history} forecast={forecast} karat={selectedKarat} />
            <div className="flex items-center gap-4 mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1.5">
                <span className="w-6 h-0.5 inline-block" style={{ backgroundColor: '#C9A94A' }} />
                Historical
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-6 h-0.5 inline-block border-t-2 border-dashed" style={{ borderColor: '#E8C96B' }} />
                Forecast
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-4 h-3 rounded inline-block opacity-30" style={{ backgroundColor: '#C9A94A' }} />
                Confidence band
              </span>
            </div>
          </div>

          {/* Basis explanation */}
          {basisDesc && (
            <div className="card">
              <h3 className="font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                Forecast Methodology
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {basisDesc}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
