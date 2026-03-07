"use client";

import Image from "next/image";

import { EmptyState } from "@/components/shared/EmptyState";
import { SectionCard } from "@/components/shared/SectionCard";
import type { FavoriteRecord } from "@/lib/utils/favorites";

type FavoritesPanelProps = {
  favorites: FavoriteRecord[];
  activePreviewItemId?: string;
  onPreviewStart: (record: FavoriteRecord) => void;
  onPreviewStop: () => void;
  onRemoveFavorite: (key: string) => void;
  onShareFavorite: (record: FavoriteRecord) => void;
  storageRecoveredFromCorruption: boolean;
};

export function FavoritesPanel({
  favorites,
  activePreviewItemId,
  onPreviewStart,
  onPreviewStop,
  onRemoveFavorite,
  onShareFavorite,
  storageRecoveredFromCorruption
}: FavoritesPanelProps) {
  return (
    <SectionCard
      eyebrow="Favorites"
      title="Saved items"
      description="Your favorites are stored locally in your browser."
    >
      {storageRecoveredFromCorruption ? (
        <p
          aria-live="polite"
          className="mb-4 flex items-center gap-2 rounded-lg bg-app-primary/10 px-3 py-2 text-xs text-app-primary-strong"
        >
          <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Favorites storage was reset due to invalid data.
        </p>
      ) : null}
      {favorites.length === 0 ? (
        <EmptyState
          title="No saved items"
          message="Save tracks from the results to build your collection."
          icon="heart"
        />
      ) : (
        <ul className="space-y-3">
          {favorites.map((favorite, index) => {
            const isPreviewActive = activePreviewItemId === favorite.id;

            return (
              <li
                key={favorite.key}
                className="group rounded-xl border border-app-border bg-app-surface-strong p-3 shadow-sm transition-all duration-300 hover:border-app-border-strong hover:shadow-md animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3">
                  <div className="overflow-hidden rounded-lg bg-app-bg-accent shadow-sm">
                    {favorite.artworkUrl ? (
                      <Image
                        src={favorite.artworkUrl}
                        alt={`${favorite.title} artwork`}
                        width={150}
                        height={150}
                        className="aspect-square h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        unoptimized
                      />
                    ) : (
                      <div className="flex aspect-square w-full items-center justify-center bg-app-border text-app-muted">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex flex-col justify-center">
                    <p className="truncate text-sm font-semibold text-app-foreground">
                      {favorite.title}
                    </p>
                    <p className="truncate text-xs text-app-muted">{favorite.artist}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        className={[
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200",
                          isPreviewActive
                            ? "bg-app-accent text-white"
                            : "bg-app-primary text-white hover:bg-app-primary-hover"
                        ].join(" ")}
                        aria-label={isPreviewActive ? "Stop preview" : "Start preview"}
                        aria-pressed={isPreviewActive}
                        onClick={() => {
                          if (isPreviewActive) {
                            onPreviewStop();
                            return;
                          }
                          onPreviewStart(favorite);
                        }}
                      >
                        {isPreviewActive ? (
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
                            <rect x="6" y="4" width="4" height="16" rx="1" />
                            <rect x="14" y="4" width="4" height="16" rx="1" />
                          </svg>
                        ) : (
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        )}
                        {isPreviewActive ? "Stop" : "Play"}
                      </button>
                      <a
                        href={favorite.openUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-app-border bg-app-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-app-foreground transition-all duration-200 hover:border-app-border-strong"
                      >
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Open
                      </a>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-full border border-app-border bg-app-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-app-foreground transition-all duration-200 hover:border-app-border-strong"
                        onClick={() => onShareFavorite(favorite)}
                      >
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        Share
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-full border border-transparent px-2.5 py-1 text-[11px] font-semibold text-app-muted transition-all duration-200 hover:border-app-border hover:bg-app-surface-elevated hover:text-app-foreground"
                        onClick={() => onRemoveFavorite(favorite.key)}
                        aria-label={`Remove ${favorite.title} from favorites`}
                      >
                        <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
