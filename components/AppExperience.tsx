"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { FavoritesPanel } from "@/components/favorites/FavoritesPanel";
import { NowPlayingBar } from "@/components/preview/NowPlayingBar";
import { PreviewPanel } from "@/components/preview/PreviewPanel";
import { DiscoveryController } from "@/components/results/DiscoveryController";
import { FeedbackNotice } from "@/components/shared/FeedbackNotice";
import { trackEvent } from "@/lib/analytics/client";
import type { TrackItem } from "@/lib/providers/types";
import {
  isItemFavorited,
  loadFavoritesFromStorage,
  removeFavoriteRecord,
  saveFavoritesToStorage,
  toggleFavoriteRecord,
  type FavoriteRecord
} from "@/lib/utils/favorites";
import { buildDeepLinkUrl, shareDeepLink } from "@/lib/utils/share";

const PREVIEW_DURATION_MS = 30_000;

export function AppExperience() {
  const searchParams = useSearchParams();
  const [activePreviewItem, setActivePreviewItem] = useState<TrackItem | null>(null);
  const [playbackStatus, setPlaybackStatus] = useState<
    "idle" | "playing" | "stopped" | "blocked"
  >("idle");
  const [previewSession, setPreviewSession] = useState(0);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [favoritesRecovered, setFavoritesRecovered] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [manualShareUrl, setManualShareUrl] = useState<string | null>(null);
  const previewTimeoutRef = useRef<number | null>(null);

  function clearPreviewTimer(): void {
    if (previewTimeoutRef.current !== null) {
      window.clearTimeout(previewTimeoutRef.current);
      previewTimeoutRef.current = null;
    }
  }

  function stopPreview(): void {
    clearPreviewTimer();
    setActivePreviewItem(null);
    setPlaybackStatus("stopped");
  }

  function startPreview(item: TrackItem): void {
    clearPreviewTimer();
    setActivePreviewItem(item);
    setPlaybackStatus("playing");
    setPreviewSession((value) => value + 1);
    trackEvent("preview_played", {
      provider: item.provider,
      id: item.id
    });

    previewTimeoutRef.current = window.setTimeout(() => {
      setActivePreviewItem(null);
      setPlaybackStatus("stopped");
      previewTimeoutRef.current = null;
    }, PREVIEW_DURATION_MS);
  }

  function handleCountryChanged(): void {
    stopPreview();
  }

  function clearShareFeedback(): void {
    setShareFeedback(null);
    setManualShareUrl(null);
  }

  function toggleFavorite(item: TrackItem): void {
    const result = toggleFavoriteRecord(favorites, item);
    setFavorites(result.nextRecords);
    saveFavoritesToStorage(result.nextRecords);
    trackEvent(result.isNowFavorite ? "favorite_saved" : "favorite_removed", {
      provider: item.provider,
      id: item.id
    });
    setShareFeedback(
      result.isNowFavorite ? "Saved to favorites." : "Removed from favorites."
    );
    setManualShareUrl(null);
  }

  async function handleShare(item: TrackItem, countryCode?: string): Promise<void> {
    if (!countryCode) {
      setShareFeedback("Select a country before sharing a track deep link.");
      setManualShareUrl(null);
      return;
    }

    const url = buildDeepLinkUrl(window.location.origin, countryCode, item.id);
    const result = await shareDeepLink(
      url,
      `Music Global - ${item.title}`,
      `Check this out from ${countryCode}.`
    );
    trackEvent("share_clicked", {
      method: result.method,
      provider: item.provider,
      id: item.id
    });

    if (result.method === "web-share") {
      setShareFeedback("Shared successfully.");
      setManualShareUrl(null);
      return;
    }

    if (result.method === "clipboard") {
      setShareFeedback("Link copied to clipboard.");
      setManualShareUrl(null);
      return;
    }

    setShareFeedback("Unable to auto-share. Copy this link manually.");
    setManualShareUrl(result.url);
  }

  const currentCountryCode = (searchParams.get("country") ?? "").trim().toUpperCase();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const loaded = loadFavoritesFromStorage();
      setFavorites(loaded.records);
      setFavoritesRecovered(loaded.recoveredFromCorruption);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => () => clearPreviewTimer(), []);
  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_24rem]">
        <div className="space-y-6">
          <DiscoveryController
            activePreviewItemId={activePreviewItem?.id}
            isItemFavorited={(item) => isItemFavorited(favorites, item)}
            onPreviewStart={startPreview}
            onPreviewStop={stopPreview}
            onToggleFavorite={toggleFavorite}
            onShareRequest={handleShare}
            onCountryChanged={handleCountryChanged}
          />
        </div>
        <div className="space-y-6">
          <PreviewPanel
            activeItem={activePreviewItem}
            playbackStatus={playbackStatus}
            previewSession={previewSession}
            onStopPreview={stopPreview}
          />
          <FavoritesPanel
            favorites={favorites}
            activePreviewItemId={activePreviewItem?.id}
            onPreviewStart={(record) => {
              startPreview({
                provider: record.provider,
                id: record.id,
                rank: 0,
                title: record.title,
                artist: record.artist,
                artworkUrl: record.artworkUrl,
                openUrl: record.openUrl,
                preview: record.preview
              });
            }}
            onPreviewStop={stopPreview}
            onRemoveFavorite={(key) => {
              const next = removeFavoriteRecord(favorites, key);
              setFavorites(next);
              saveFavoritesToStorage(next);
            }}
            onShareFavorite={(record) =>
              handleShare(
                {
                  provider: record.provider,
                  id: record.id,
                  rank: 0,
                  title: record.title,
                  artist: record.artist,
                  artworkUrl: record.artworkUrl,
                  openUrl: record.openUrl,
                  preview: record.preview
                },
                currentCountryCode || undefined
              )
            }
            storageRecoveredFromCorruption={favoritesRecovered}
          />
        </div>
      </div>
      {shareFeedback ? (
        <FeedbackNotice
          message={shareFeedback}
          manualUrl={manualShareUrl}
          onDismiss={clearShareFeedback}
        />
      ) : null}
      {playbackStatus === "playing" && activePreviewItem ? (
        <NowPlayingBar item={activePreviewItem} onStop={stopPreview} />
      ) : null}
    </>
  );
}
