"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { CountrySelect } from "@/components/country-select/CountrySelect";
import { ResultsPanel } from "@/components/results/ResultsPanel";
import { trackEvent } from "@/lib/analytics/client";
import { isSupportedCountryCode } from "@/lib/utils/country";
import { detectCountryFromLocale } from "@/lib/utils/localeCountry";
import {
  loadRecentCountries,
  pushRecentCountry,
  saveRecentCountries,
  type RecentCountryRecord
} from "@/lib/utils/recentCountries";
import type { TrackItem } from "@/lib/providers/types";
import type { ApiError, TopItemsResponse } from "@/types/api";

type ResultsStatus = "idle" | "loading" | "success" | "empty" | "error";

type DiscoveryControllerProps = {
  activePreviewItemId?: string;
  isItemFavorited: (item: TrackItem) => boolean;
  onPreviewStart: (item: TrackItem) => void;
  onPreviewStop: () => void;
  onToggleFavorite: (item: TrackItem) => void;
  onShareRequest: (item: TrackItem, countryCode?: string) => Promise<void>;
  onCountryChanged: () => void;
};

const REQUEST_TIMEOUT_MS = 10_000;

function toApiError(error: unknown): ApiError {
  if (typeof error === "object" && error !== null) {
    const maybeApiError = error as Partial<ApiError>;
    if (typeof maybeApiError.code === "string" && typeof maybeApiError.message === "string") {
      return {
        code: maybeApiError.code,
        message: maybeApiError.message,
        details: maybeApiError.details
      };
    }
  }

  return {
    code: "UPSTREAM_ERROR",
    message: "Unable to load trending items right now. Please retry."
  };
}

async function fetchTopItems(
  countryCode: string,
  signal: AbortSignal
): Promise<TopItemsResponse> {
  const response = await fetch(
    `/api/top?country=${encodeURIComponent(countryCode)}&limit=25`,
    {
      signal,
      cache: "no-store"
    }
  );

  const payload = (await response.json()) as TopItemsResponse | ApiError;
  if (!response.ok) {
    throw payload;
  }

  return payload as TopItemsResponse;
}

export function DiscoveryController({
  activePreviewItemId,
  isItemFavorited,
  onPreviewStart,
  onPreviewStop,
  onToggleFavorite,
  onShareRequest,
  onCountryChanged
}: DiscoveryControllerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState<ResultsStatus>("idle");
  const [response, setResponse] = useState<TopItemsResponse | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [errorCountry, setErrorCountry] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [recentCountries, setRecentCountries] = useState<RecentCountryRecord[]>([]);
  const [suggestedCountry, setSuggestedCountry] = useState<string | undefined>(undefined);

  const requestCounterRef = useRef(0);
  const loadStartRef = useRef<number | null>(null);

  const countryParam = (searchParams.get("country") ?? "").trim().toUpperCase();
  const selectedItemId = (searchParams.get("id") ?? "").trim() || undefined;

  const hasCountryParam = countryParam.length > 0;
  const hasInvalidCountryParam = hasCountryParam && !isSupportedCountryCode(countryParam);

  useEffect(() => {
    if (!hasCountryParam || hasInvalidCountryParam) {
      return;
    }

    const requestId = ++requestCounterRef.current;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    loadStartRef.current = performance.now();

    fetchTopItems(countryParam, controller.signal)
      .then((nextResponse) => {
        if (requestId !== requestCounterRef.current) {
          return;
        }

        setResponse(nextResponse);
        setStatus(nextResponse.items.length > 0 ? "success" : "empty");

        const startedAt = loadStartRef.current;
        if (startedAt !== null) {
          trackEvent("results_loaded", {
            country: countryParam,
            count: nextResponse.items.length,
            latency_ms: Math.round(performance.now() - startedAt)
          });
        }
      })
      .catch((nextError: unknown) => {
        if (controller.signal.aborted || requestId !== requestCounterRef.current) {
          return;
        }

        setResponse(null);
        setError(toApiError(nextError));
        setErrorCountry(countryParam);
        setStatus("error");
      })
      .finally(() => {
        clearTimeout(timeout);
      });

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [countryParam, hasCountryParam, hasInvalidCountryParam, retryNonce]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setRecentCountries(loadRecentCountries());
      setSuggestedCountry(detectCountryFromLocale(navigator.language));
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  function updateUrl(nextCountryCode: string): void {
    const nextParams = new URLSearchParams(searchParams.toString());
    const countryCode = nextCountryCode.toUpperCase().trim();

    if (countryCode) {
      nextParams.set("country", countryCode);
      nextParams.delete("id");
    } else {
      nextParams.delete("country");
      nextParams.delete("id");
    }

    const nextQuery = nextParams.toString();
    setResponse(null);
    setError(null);
    setErrorCountry(null);
    setStatus("loading");
    if (countryCode) {
      trackEvent("country_selected", { country: countryCode });
      updateRecentCountries(countryCode);
    }
    onCountryChanged();
    router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  }

  const responseMatchesCountry = response?.meta.country === countryParam;
  const errorMatchesCountry = errorCountry === countryParam;

  let displayState: ResultsStatus;
  if (!hasCountryParam || hasInvalidCountryParam) {
    displayState = "idle";
  } else if (status === "error" && errorMatchesCountry) {
    displayState = "error";
  } else if (responseMatchesCountry) {
    displayState = response.items.length > 0 ? "success" : "empty";
  } else {
    displayState = "loading";
  }

  const displayResponse = responseMatchesCountry ? response : null;
  const displayError = displayState === "error" ? error : null;

  function updateRecentCountries(countryCode: string): void {
    const nextRecent = pushRecentCountry(recentCountries, countryCode);
    setRecentCountries(nextRecent);
    saveRecentCountries(nextRecent);
  }

  return (
    <>
      <CountrySelect
        selectedCountry={hasCountryParam ? countryParam : undefined}
        onCountryChange={updateUrl}
        isLoading={status === "loading"}
        hasInvalidCountryParam={hasInvalidCountryParam}
        recentCountries={recentCountries.map((record) => record.code)}
        suggestedCountry={suggestedCountry}
      />
      <ResultsPanel
        state={displayState}
        response={displayResponse}
        error={displayError}
        selectedItemId={selectedItemId}
        activePreviewItemId={activePreviewItemId}
        hasInvalidCountryParam={hasInvalidCountryParam}
        isItemFavorited={isItemFavorited}
        onPreviewStart={onPreviewStart}
        onPreviewStop={onPreviewStop}
        onToggleFavorite={onToggleFavorite}
        onShareRequest={onShareRequest}
        currentCountryCode={countryParam || undefined}
        onRetry={() => {
          setError(null);
          setErrorCountry(null);
          setStatus("loading");
          setRetryNonce((value) => value + 1);
        }}
      />
    </>
  );
}
