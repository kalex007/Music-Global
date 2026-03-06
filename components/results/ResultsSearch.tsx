type ResultsSearchProps = {
  query: string;
  onQueryChange: (nextQuery: string) => void;
  onClear: () => void;
};

export function ResultsSearch({ query, onQueryChange, onClear }: ResultsSearchProps) {
  return (
    <div className="rounded-2xl border border-app-border bg-white/60 p-3">
      <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-app-muted">
        Search In Results
        <div className="flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.currentTarget.value)}
            placeholder="Filter by title or artist"
            className="w-full rounded-xl border border-app-border bg-app-surface-strong px-3 py-2 text-sm text-app-foreground"
          />
          {query ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-xl border border-app-border px-3 py-2 text-xs font-semibold text-app-foreground"
            >
              Clear
            </button>
          ) : null}
        </div>
      </label>
    </div>
  );
}

