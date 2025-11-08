export function DashboardSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <div className="h-24 bg-surface-2 rounded-lg animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-32 bg-surface-2 rounded-lg animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="h-64 bg-surface-2 rounded-lg animate-pulse" />
        <div className="h-64 bg-surface-2 rounded-lg animate-pulse" />
      </div>
    </div>
  );
}
