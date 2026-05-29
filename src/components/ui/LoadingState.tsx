'use client';

interface Props {
  message?: string;
  rows?: number;
}

export function LoadingState({ message = 'Loading...', rows = 4 }: Props) {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-3 py-2">
        <div
          className="w-2 h-2 rounded-full animate-pulse"
          style={{ backgroundColor: '#C9A94A' }}
        />
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{message}</span>
      </div>
      <div className={`grid grid-cols-2 sm:grid-cols-${Math.min(rows, 4)} gap-4`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="shimmer h-36 rounded-2xl"
            style={{ animationDelay: `${i * 100}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
