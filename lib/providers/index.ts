import type { ProviderAdapter, ProviderDescriptor } from "@/lib/providers/types";
import { createYouTubeProviderAdapter, youtubeProvider } from "@/lib/providers/youtube";

export const defaultProvider: ProviderDescriptor = youtubeProvider;

export function getProviderSourceLabel(provider: ProviderDescriptor): string {
  return `${provider.label} - ${provider.description}`;
}

export function createActiveProviderAdapter(apiKey: string): ProviderAdapter {
  return createYouTubeProviderAdapter(apiKey);
}
