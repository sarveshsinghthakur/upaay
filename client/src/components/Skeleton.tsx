export function MovieCardSkeleton() {
  return (
    <div className="flex-shrink-0 w-[160px] sm:w-[180px] lg:w-[200px]">
      <div className="skeleton aspect-[2/3] rounded-2xl mb-3" />
      <div className="skeleton h-4 w-3/4 mb-2" />
      <div className="skeleton h-3 w-1/2" />
    </div>
  );
}

export function MovieGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[2/3] rounded-2xl mb-3" />
          <div className="skeleton h-4 w-3/4 mb-2" />
          <div className="skeleton h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function TheatreCardSkeleton() {
  return (
    <div className="bg-surface-2 rounded-2xl p-5 border border-white/[0.06]">
      <div className="skeleton h-5 w-2/3 mb-3" />
      <div className="skeleton h-3 w-1/2 mb-4" />
      <div className="flex gap-2">
        <div className="skeleton h-6 w-16 rounded-lg" />
        <div className="skeleton h-6 w-16 rounded-lg" />
      </div>
    </div>
  );
}

export function SeatGridSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 13 }).map((_, row) => (
        <div key={row} className="flex items-center gap-2 justify-center">
          <div className="w-5 skeleton h-4" />
          <div className="flex gap-1">
            {Array.from({ length: 12 }).map((_, col) => (
              <div key={col} className="w-6 h-6 skeleton rounded" />
            ))}
          </div>
          <div className="w-5 skeleton h-4" />
        </div>
      ))}
    </div>
  );
}
