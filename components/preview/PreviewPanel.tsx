"use client";

import type { TrackItem } from "@/lib/providers/types";

import { EmptyState } from "@/components/shared/EmptyState";
import { SectionCard } from "@/components/shared/SectionCard";

type PreviewPanelProps = {
  activeItem: TrackItem | null;
  playbackStatus: "idle" | "playing" | "stopped" | "blocked";
  previewSession: number;
  onStopPreview: () => void;
};

export function PreviewPanel({
  activeItem,
  playbackStatus,
  previewSession,
  onStopPreview
}: PreviewPanelProps) {
  const isPlaying = playbackStatus === "playing" && Boolean(activeItem);

  return (
    <SectionCard
      eyebrow="Preview"
      title="Sampling deck"
      description="Playback automatically stops after 30 seconds."
    >
      {!activeItem ? (
        <EmptyState
          title="No preview active"
          message="Select Preview on any track to start sampling."
          icon="music"
        />
      ) : (
        <div className="space-y-4 animate-fade-in">
          <div className="rounded-xl border border-app-border bg-app-surface-strong p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 items-center justify-center">
                    <span className="absolute h-2 w-2 animate-ping rounded-full bg-app-accent opacity-75" />
                    <span className="relative h-2 w-2 rounded-full bg-app-accent" />
                  </span>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-accent">
                    Now playing
                  </p>
                </div>
                <p className="mt-2 truncate text-base font-semibold text-app-foreground">
                  {activeItem.title}
                </p>
                <p className="truncate text-sm text-app-muted">{activeItem.artist}</p>
              </div>
              <button
                type="button"
                onClick={onStopPreview}
                aria-label="Stop preview"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-app-accent text-white shadow-sm transition-all duration-200 hover:bg-app-accent-hover hover:shadow-md"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              </button>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-app-border">
              <div className="h-full w-full origin-left animate-[progress_30s_linear] bg-app-accent" style={{ animation: "progress 30s linear forwards" }} />
            </div>
            <p className="mt-2 text-xs text-app-muted">
              30-second preview
            </p>
          </div>
          {activeItem.preview.type === "youtube_iframe" ? (
            <div className="overflow-hidden rounded-xl border border-app-border bg-app-foreground shadow-lg">
              <iframe
                key={`${activeItem.id}-${previewSession}`}
                title={`Preview player for ${activeItem.title}`}
                src={`https://www.youtube.com/embed/${activeItem.preview.urlOrId}?autoplay=1&controls=1&modestbranding=1&rel=0`}
                allow="autoplay; encrypted-media; picture-in-picture"
                className="aspect-video w-full"
              />
            </div>
          ) : (
            <audio
              key={`${activeItem.id}-${previewSession}`}
              controls
              autoPlay
              src={activeItem.preview.urlOrId}
              className="w-full rounded-xl"
            />
          )}
          {!isPlaying ? (
            <p className="flex items-center gap-2 text-xs text-app-muted">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Press Preview again if autoplay was blocked.
            </p>
          ) : null}
        </div>
      )}
    </SectionCard>
  );
}
