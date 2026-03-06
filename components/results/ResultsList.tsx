import type { TrackItem } from "@/lib/providers/types";

import { ResultCard } from "@/components/results/ResultCard";

type ResultsListProps = {
  items: TrackItem[];
  selectedItemId?: string;
  activePreviewItemId?: string;
  isItemFavorited: (item: TrackItem) => boolean;
  onPreviewStart: (item: TrackItem) => void;
  onPreviewStop: () => void;
  onToggleFavorite: (item: TrackItem) => void;
  onShareRequest: (item: TrackItem, countryCode?: string) => Promise<void>;
  currentCountryCode?: string;
};

export function ResultsList({
  items,
  selectedItemId,
  activePreviewItemId,
  isItemFavorited,
  onPreviewStart,
  onPreviewStop,
  onToggleFavorite,
  onShareRequest,
  currentCountryCode
}: ResultsListProps) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <ResultCard
          key={item.id}
          item={item}
          isSelected={selectedItemId === item.id}
          isPreviewActive={activePreviewItemId === item.id}
          isFavorite={isItemFavorited(item)}
          onPreviewStart={onPreviewStart}
          onPreviewStop={onPreviewStop}
          onToggleFavorite={onToggleFavorite}
          onShareRequest={onShareRequest}
          currentCountryCode={currentCountryCode}
        />
      ))}
    </ul>
  );
}
