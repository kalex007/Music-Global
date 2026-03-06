type LoadingSkeletonProps = {
  rows?: number;
};

export function LoadingSkeleton({ rows = 3 }: LoadingSkeletonProps) {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="grid grid-cols-[3rem_minmax(0,1fr)] gap-4 rounded-3xl border border-app-border bg-white/40 p-4"
        >
          <div className="aspect-square rounded-2xl bg-app-border" />
          <div className="space-y-3">
            <div className="h-4 w-16 rounded-full bg-app-border" />
            <div className="h-5 w-3/4 rounded-full bg-app-border" />
            <div className="h-4 w-1/2 rounded-full bg-app-border" />
          </div>
        </div>
      ))}
    </div>
  );
}

