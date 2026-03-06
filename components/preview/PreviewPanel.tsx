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
      description="Only one preview plays at a time and playback automatically stops after about 30 seconds."
    >
      {!activeItem ? (
        <EmptyState
          title="No preview active"
          message="Select Preview on a result item to start sampling."
        />
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl border border-app-border bg-app-surface-strong p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-muted">
              Now previewing
            </p>
            <p className="mt-1 truncate text-base font-semibold text-app-foreground">
              {activeItem.title}
            </p>
            <p className="truncate text-sm text-app-muted">{activeItem.artist}</p>
            <p className="mt-2 text-xs text-app-muted">
              Preview is capped to approximately 30 seconds.
            </p>
            <button
              type="button"
              onClick={onStopPreview}
              aria-label="Stop preview"
              className="mt-3 rounded-xl bg-app-accent px-3 py-2 text-xs font-semibold text-white"
            >
              Stop preview
            </button>
          </div>
          {activeItem.preview.type === "youtube_iframe" ? (
            <div className="overflow-hidden rounded-2xl border border-app-border bg-black">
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
              className="w-full"
            />
          )}
          {!isPlaying ? (
            <p className="text-xs text-app-muted">
              Playback is not active. Press Preview again if autoplay was blocked.
            </p>
          ) : null}
        </div>
      )}
    </SectionCard>
  );
}
