type LoadingSkeletonProps = {
  rows?: number;
};

export function LoadingSkeleton({ rows = 3 }: LoadingSkeletonProps) {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 rounded-2xl border border-app-border bg-app-surface-strong p-4 shadow-sm animate-pulse"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="aspect-square rounded-xl bg-app-bg-accent" />
          <div className="space-y-3 py-1">
            <div className="h-4 w-3/4 rounded-full bg-app-bg-accent" />
            <div className="h-3 w-1/2 rounded-full bg-app-bg-accent" />
            <div className="flex gap-2 pt-1">
              <div className="h-8 w-20 rounded-full bg-app-bg-accent" />
              <div className="h-8 w-16 rounded-full bg-app-bg-accent" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

