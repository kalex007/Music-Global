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
    <div className="rounded-[1.5rem] border border-app-border bg-app-surface-strong px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-muted">
        Source
      </p>
      <p className="mt-1 text-sm font-medium leading-6 text-app-foreground">
        {sourceLabel}
      </p>
      <p className="mt-1 text-xs leading-5 text-app-muted">
        Trending video results for {countryCode}. This is a discovery proxy, not an
        official track chart.
      </p>
      <p className="mt-1 text-xs font-medium text-app-muted">
        {itemCount} items loaded
      </p>
    </div>
  );
}

