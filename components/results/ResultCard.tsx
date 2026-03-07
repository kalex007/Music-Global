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
        "group rounded-2xl border bg-app-surface-strong p-4 transition-all duration-300 hover:shadow-lg sm:p-5",
        isSelected
          ? "border-app-primary shadow-lg ring-2 ring-app-primary/20"
          : "border-app-border shadow-sm hover:border-app-border-strong"
      ].join(" ")}
    >
      <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[6rem_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-xl bg-app-bg-accent shadow-sm">
          {item.artworkUrl ? (
            <Image
              src={item.artworkUrl}
              alt={`${item.title} artwork`}
              width={176}
              height={176}
              className="aspect-square h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          ) : (
            <div className="aspect-square w-full bg-app-border" />
          )}
          <div className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-app-foreground/80 text-[10px] font-bold text-white backdrop-blur-sm">
            {item.rank}
          </div>
        </div>
        <div className="min-w-0 space-y-2">
          <div>
            <p className="truncate text-base font-semibold text-app-foreground">
              {item.title}
            </p>
            <p className="truncate text-sm text-app-muted">{item.artist}</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-app-muted">
            <p>
              <span className="font-medium text-app-foreground-secondary">Genre:</span>{" "}
              {item.genre ?? "-"}
            </p>
            <p>
              <span className="font-medium text-app-foreground-secondary">{yearLabel}:</span>{" "}
              {item.year ?? "-"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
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
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200",
                isPreviewActive
                  ? "bg-app-accent text-white shadow-sm hover:bg-app-accent-hover"
                  : "bg-app-primary text-white shadow-sm hover:bg-app-primary-hover hover:shadow-md"
              ].join(" ")}
            >
              {isPreviewActive ? (
                <>
                  <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                  Stop
                </>
              ) : (
                <>
                  <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Preview
                </>
              )}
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
              className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-surface-strong px-4 py-2 text-xs font-semibold text-app-foreground transition-all duration-200 hover:border-app-border-strong hover:bg-app-surface-elevated hover:shadow-sm"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Open
            </a>
            <FavoriteButton
              isFavorite={isFavorite}
              onToggle={() => onToggleFavorite(item)}
            />
            <button
              type="button"
              aria-label={`Share ${item.title}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-surface-strong px-4 py-2 text-xs font-semibold text-app-foreground transition-all duration-200 hover:border-app-border-strong hover:bg-app-surface-elevated hover:shadow-sm"
              onClick={() => {
                void onShareRequest(item, currentCountryCode);
              }}
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
