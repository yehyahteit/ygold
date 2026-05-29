'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong.', onRetry }: Props) {
  return (
    <div
      className="rounded-2xl p-8 text-center space-y-4"
      style={{
        backgroundColor: 'rgba(248,113,113,0.06)',
        border: '1px solid rgba(248,113,113,0.2)',
      }}
    >
      <AlertTriangle size={36} className="mx-auto text-red-400 opacity-70" />
      <div>
        <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>Oops!</p>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="ghost-btn mx-auto flex items-center gap-2">
          <RefreshCw size={14} /> Try Again
        </button>
      )}
    </div>
  );
}
