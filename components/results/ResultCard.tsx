import Image from "next/image";

import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { trackEvent } from "@/lib/analytics/client";
import type { TrackItem } from "@/lib/providers/types";

type ResultCardProps = {
  item: TrackItem;
  isSelected: boolean;
  isPreviewActive: boolean;
  isFavorite: boolean;
  onPreviewStart: (item: TrackItem) => void;
  onPreviewStop: () => void;
  onToggleFavorite: (item: TrackItem) => void;
  onShareRequest: (item: TrackItem, countryCode?: string) => Promise<void>;
  currentCountryCode?: string;
};

export function ResultCard({
  item,
  isSelected,
  isPreviewActive,
  isFavorite,
  onPreviewStart,
  onPreviewStop,
  onToggleFavorite,
  onShareRequest,
  currentCountryCode
}: ResultCardProps) {
  const yearLabel = item.provider === "youtube" ? "Video year" : "Year";

  return (
    <li
      className={[
        "rounded-2xl border bg-app-surface-strong p-3 sm:p-4",
        isSelected
          ? "border-app-primary ring-2 ring-app-primary/30"
          : "border-app-border"
      ].join(" ")}
    >
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-app-border bg-white/70">
          {item.artworkUrl ? (
            <Image
              src={item.artworkUrl}
              alt={`${item.title} artwork`}
              width={176}
              height={176}
              className="aspect-square h-auto w-full object-cover"
              unoptimized
            />
          ) : (
            <div className="aspect-square w-full bg-app-border" />
          )}
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-app-muted">
            #{item.rank}
          </p>
          <p className="truncate text-base font-semibold text-app-foreground">
            {item.title}
          </p>
          <p className="truncate text-sm text-app-muted">{item.artist}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-app-muted">
            <p>
              <span className="font-semibold text-app-foreground">Genre:</span>{" "}
              {item.genre ?? "-"}
            </p>
            <p>
              <span className="font-semibold text-app-foreground">{yearLabel}:</span>{" "}
              {item.year ?? "-"}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              aria-label={isPreviewActive ? "Stop preview" : "Play 30 second preview"}
              aria-pressed={isPreviewActive}
              onClick={() => {
                if (isPreviewActive) {
                  onPreviewStop();
                  return;
                }
                onPreviewStart(item);
              }}
              className={[
                "rounded-xl px-3 py-2 text-xs font-semibold transition",
                isPreviewActive
                  ? "bg-app-accent text-white"
                  : "bg-app-primary text-white hover:bg-app-primary-strong"
              ].join(" ")}
            >
              {isPreviewActive ? "Stop preview" : "Preview 30s"}
            </button>
            <a
              href={item.openUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${item.title} in provider`}
              onClick={() => {
                trackEvent("open_clicked", {
                  provider: item.provider,
                  id: item.id
                });
              }}
              className="rounded-xl border border-app-border px-3 py-2 text-xs font-semibold text-app-foreground transition hover:border-app-border-strong hover:bg-white/70"
            >
              Open in provider
            </a>
            <FavoriteButton
              isFavorite={isFavorite}
              onToggle={() => onToggleFavorite(item)}
            />
            <button
              type="button"
              aria-label={`Share ${item.title}`}
              className="rounded-xl border border-app-border px-3 py-2 text-xs font-semibold text-app-foreground transition hover:border-app-border-strong hover:bg-white/70"
              onClick={() => {
                void onShareRequest(item, currentCountryCode);
              }}
            >
              Share
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
