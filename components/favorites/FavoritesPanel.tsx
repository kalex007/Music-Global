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
      description="Favorites are stored locally in your browser only, with no account required."
    >
      {storageRecoveredFromCorruption ? (
        <p
          aria-live="polite"
          className="mb-3 rounded-xl border border-app-border bg-white/70 px-3 py-2 text-xs text-app-muted"
        >
          Favorites storage was invalid and has been reset safely.
        </p>
      ) : null}
      {favorites.length === 0 ? (
        <EmptyState
          title="No saved items"
          message="Save tracks from the results list to build a local favorites collection."
        />
      ) : (
        <ul className="space-y-2">
          {favorites.map((favorite) => {
            const isPreviewActive = activePreviewItemId === favorite.id;

            return (
              <li
                key={favorite.key}
                className="rounded-2xl border border-app-border bg-app-surface-strong p-3"
              >
                <div className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-3">
                  <div className="overflow-hidden rounded-xl border border-app-border bg-white/70">
                    {favorite.artworkUrl ? (
                      <Image
                        src={favorite.artworkUrl}
                        alt={`${favorite.title} artwork`}
                        width={150}
                        height={150}
                        className="aspect-square h-auto w-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="aspect-square w-full bg-app-border" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-app-foreground">
                      {favorite.title}
                    </p>
                    <p className="truncate text-xs text-app-muted">{favorite.artist}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-lg bg-app-primary px-2 py-1 text-xs font-semibold text-white"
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
                        {isPreviewActive ? "Stop" : "Preview"}
                      </button>
                      <a
                        href={favorite.openUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-app-border px-2 py-1 text-xs font-semibold text-app-foreground"
                      >
                        Open
                      </a>
                      <button
                        type="button"
                        className="rounded-lg border border-app-border px-2 py-1 text-xs font-semibold text-app-foreground"
                        onClick={() => onShareFavorite(favorite)}
                      >
                        Share
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-app-border px-2 py-1 text-xs font-semibold text-app-foreground"
                        onClick={() => onRemoveFavorite(favorite.key)}
                        aria-label={`Remove ${favorite.title} from favorites`}
                      >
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
