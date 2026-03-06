import type { TrackItem } from "@/lib/providers/types";

type NowPlayingBarProps = {
  item: TrackItem;
  onStop: () => void;
};

export function NowPlayingBar({ item, onStop }: NowPlayingBarProps) {
  return (
    <div className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-3xl -translate-x-1/2 rounded-2xl border border-app-border bg-app-surface-strong/95 px-4 py-3 shadow-app backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-app-muted">
            Now playing preview
          </p>
          <p className="truncate text-sm font-semibold text-app-foreground">{item.title}</p>
          <p className="truncate text-xs text-app-muted">{item.artist}</p>
        </div>
        <button
          type="button"
          onClick={onStop}
          className="shrink-0 rounded-xl bg-app-accent px-3 py-2 text-xs font-semibold text-white"
          aria-label="Stop now playing preview"
        >
          Stop
        </button>
      </div>
    </div>
  );
}

