import type { TrackItem } from "@/lib/providers/types";

type NowPlayingBarProps = {
  item: TrackItem;
  onStop: () => void;
};

export function NowPlayingBar({ item, onStop }: NowPlayingBarProps) {
  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 animate-slide-up rounded-2xl border border-app-border bg-app-surface-elevated/98 px-4 py-3 shadow-xl backdrop-blur-lg sm:bottom-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-app-accent/10">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-app-accent opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-app-accent" />
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-app-foreground">{item.title}</p>
            <p className="truncate text-xs text-app-muted">{item.artist}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onStop}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-app-foreground text-app-surface-strong transition-all duration-200 hover:scale-105 hover:shadow-lg"
          aria-label="Stop now playing preview"
        >
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
      </div>
    </div>
  );
}

