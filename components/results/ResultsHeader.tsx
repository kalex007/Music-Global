type ResultsHeaderProps = {
  sourceLabel: string;
  countryCode: string;
  itemCount: number;
};

export function ResultsHeader({
  sourceLabel,
  countryCode,
  itemCount
}: ResultsHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-app-border bg-app-surface-strong px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-app-accent/10 text-app-accent">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-app-foreground">
            Trending in {countryCode}
          </p>
          <p className="text-xs text-app-muted">
            via {sourceLabel}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 rounded-full bg-app-bg-accent px-3 py-1.5">
        <span className="text-sm font-semibold text-app-foreground">{itemCount}</span>
        <span className="text-xs text-app-muted">tracks</span>
      </div>
    </div>
  );
}

