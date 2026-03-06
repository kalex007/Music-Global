export type PreviewType = "youtube_iframe" | "audio";

export type ProviderName = "youtube" | string;

export type TrackPreview = {
  type: PreviewType;
  urlOrId: string;
};

export type TrackItem = {
  provider: ProviderName;
  id: string;
  rank: number;
  title: string;
  artist: string;
  artworkUrl: string;
  openUrl: string;
  preview: TrackPreview;
  genre?: string;
  year?: string;
};

export type ProviderDescriptor = {
  name: ProviderName;
  label: string;
  description: string;
};

export interface ProviderAdapter {
  readonly provider: ProviderDescriptor;
  getTop(countryCode: string, limit: number): Promise<TrackItem[]>;
}

