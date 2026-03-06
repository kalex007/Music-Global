"use client";

import { useDeferredValue, useState } from "react";

import type { ApiError, TopItemsResponse } from "@/types/api";
import type { TrackItem } from "@/lib/providers/types";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { ResultsHeader } from "@/components/results/ResultsHeader";
import { ResultsList } from "@/components/results/ResultsList";
import { ResultsSearch } from "@/components/results/ResultsSearch";
import { SectionCard } from "@/components/shared/SectionCard";

type ResultsStatus = "idle" | "loading" | "success" | "empty" | "error";

type ResultsPanelProps = {
  state: ResultsStatus;
  response: TopItemsResponse | null;
  error: ApiError | null;
  selectedItemId?: string;
  activePreviewItemId?: string;
  hasInvalidCountryParam: boolean;
  isItemFavorited: (item: TrackItem) => boolean;
  onPreviewStart: (item: TrackItem) => void;
  onPreviewStop: () => void;
  onToggleFavorite: (item: TrackItem) => void;
  onShareRequest: (item: TrackItem, countryCode?: string) => Promise<void>;
  currentCountryCode?: string;
  onRetry: () => void;
};

export function ResultsPanel({
  state,
  response,
  error,
  selectedItemId,
  activePreviewItemId,
  hasInvalidCountryParam,
  isItemFavorited,
  onPreviewStart,
  onPreviewStop,
  onToggleFavorite,
  onShareRequest,
  currentCountryCode,
  onRetry
}: ResultsPanelProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery.trim().toLowerCase());

  const sourceLabel = response?.meta.sourceLabel ?? "YouTube - Most Popular - Music";
  const filteredItems = response
    ? response.items.filter((item) => {
        if (!deferredQuery) {
          return true;
        }

        return (
          item.title.toLowerCase().includes(deferredQuery) ||
          item.artist.toLowerCase().includes(deferredQuery)
        );
      })
    : [];
  const selectedItemExists =
    selectedItemId !== undefined &&
    Boolean(filteredItems.some((item) => item.id === selectedItemId));

  const errorMessage =
    error?.code === "RATE_LIMITED"
      ? "Provider quota is temporarily limited. Please wait a moment and retry."
      : (error?.message ?? "Please try again.");

  return (
    <SectionCard
      eyebrow="Results"
      title="Trending results"
      description="Country-specific results are loaded from /api/top. Requests are canceled on country changes so only the latest selection is rendered."
    >
      <div className="space-y-4">
        {state === "loading" ? <LoadingSkeleton rows={4} /> : null}
        {state === "idle" ? (
          <EmptyState
            title={
              hasInvalidCountryParam
                ? "Invalid country in URL"
                : "No country selected yet"
            }
            message={
              hasInvalidCountryParam
                ? "The current URL contains an unsupported country code. Select a valid country to continue."
                : "Choose a country to load the latest normalized top items."
            }
          />
        ) : null}
        {state === "error" ? (
          <div className="space-y-3">
            <ErrorState
              title="Unable to load results"
              message={errorMessage}
            />
            <button
              type="button"
              onClick={onRetry}
              className="rounded-2xl bg-app-primary px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : null}
        {state === "empty" ? (
          <EmptyState
            title="No results returned"
            message="The provider returned no items for this country right now. Try another country or retry shortly."
          />
        ) : null}
        {state === "success" && response ? (
          <div className="space-y-3">
            <ResultsHeader
              sourceLabel={sourceLabel}
              countryCode={response.meta.country}
              itemCount={response.items.length}
            />
            <ResultsSearch
              query={searchQuery}
              onQueryChange={setSearchQuery}
              onClear={() => setSearchQuery("")}
            />
            {filteredItems.length === 0 && searchQuery ? (
              <EmptyState
                title="No matches for your search"
                message="Try a different title or artist term, or clear search to view all results."
              />
            ) : null}
            <ResultsList
              items={filteredItems}
              selectedItemId={selectedItemId}
              activePreviewItemId={activePreviewItemId}
              isItemFavorited={isItemFavorited}
              onPreviewStart={onPreviewStart}
              onPreviewStop={onPreviewStop}
              onToggleFavorite={onToggleFavorite}
              onShareRequest={onShareRequest}
              currentCountryCode={currentCountryCode}
            />
            {selectedItemId && !selectedItemExists ? (
              <p className="text-sm text-app-muted">
                Selected item from URL was not found in current results.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </SectionCard>
  );
}
