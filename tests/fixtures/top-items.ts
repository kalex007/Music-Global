import type { TopItemsResponse } from "@/types/api";

export const topItemsFixture: TopItemsResponse = {
  items: [
    {
      provider: "youtube",
      id: "video123",
      rank: 1,
      title: "Song One",
      artist: "Artist One",
      artworkUrl: "https://example.com/art-1.jpg",
      openUrl: "https://www.youtube.com/watch?v=video123",
      preview: {
        type: "youtube_iframe",
        urlOrId: "video123"
      },
      genre: undefined,
      year: "2025"
    },
    {
      provider: "youtube",
      id: "video456",
      rank: 2,
      title: "Song Two",
      artist: "Artist Two",
      artworkUrl: "https://example.com/art-2.jpg",
      openUrl: "https://www.youtube.com/watch?v=video456",
      preview: {
        type: "youtube_iframe",
        urlOrId: "video456"
      },
      genre: undefined,
      year: "2024"
    }
  ],
  meta: {
    country: "US",
    limit: 25,
    provider: "youtube",
    sourceLabel: "YouTube - Most Popular - Music"
  }
};

