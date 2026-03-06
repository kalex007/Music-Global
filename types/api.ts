import type { ProviderName, TrackItem } from "@/lib/providers/types";

export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export type TopItemsResponse = {
  items: TrackItem[];
  meta: {
    country: string;
    limit: number;
    provider: ProviderName;
    sourceLabel: string;
  };
};

