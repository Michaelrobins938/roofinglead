interface DashboardErrorProps {
  error: Error;
  onRetry?: () => void;
}

export function DashboardError({ error, onRetry }: DashboardErrorProps) {
  return (
    <div className="p-4">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-2">
        <h3 className="font-medium text-red-800 flex items-center gap-2">
          <svg className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Dashboard Load Error
        </h3>
        <p className="text-sm text-red-700">
          {error.message || 'Failed to load dashboard data'}
        </p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={onRetry || (() => window.location.reload())}
            className="px-3 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-800 rounded transition-colors"
          >
            Retry
          </button>
          <button
            onClick={() => console.error('Dashboard error:', error)}
            className="px-3 py-1 text-sm bg-transparent text-red-700 hover:bg-red-100 rounded transition-colors"
          >
            Debug
          </button>
        </div>
      </div>
    </div>
  );
}
