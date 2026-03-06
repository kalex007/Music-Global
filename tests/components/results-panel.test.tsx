import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ResultsPanel } from "@/components/results/ResultsPanel";
import { topItemsFixture } from "@/tests/fixtures/top-items";

const noopAsync = async () => {};

describe("ResultsPanel", () => {
  it("renders loading state", () => {
    render(
      <ResultsPanel
        state="loading"
        response={null}
        error={null}
        hasInvalidCountryParam={false}
        isItemFavorited={() => false}
        onPreviewStart={vi.fn()}
        onPreviewStop={vi.fn()}
        onToggleFavorite={vi.fn()}
        onShareRequest={noopAsync}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText("Trending results")).toBeInTheDocument();
  });

  it("renders error state with retry", () => {
    const onRetry = vi.fn();
    render(
      <ResultsPanel
        state="error"
        response={null}
        error={{ code: "UPSTREAM_ERROR", message: "failed" }}
        hasInvalidCountryParam={false}
        isItemFavorited={() => false}
        onPreviewStart={vi.fn()}
        onPreviewStop={vi.fn()}
        onToggleFavorite={vi.fn()}
        onShareRequest={noopAsync}
        onRetry={onRetry}
      />
    );

    expect(screen.getByText("Unable to load results")).toBeInTheDocument();
    screen.getByRole("button", { name: "Retry" }).click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders populated state", () => {
    render(
      <ResultsPanel
        state="success"
        response={topItemsFixture}
        error={null}
        hasInvalidCountryParam={false}
        isItemFavorited={() => false}
        onPreviewStart={vi.fn()}
        onPreviewStop={vi.fn()}
        onToggleFavorite={vi.fn()}
        onShareRequest={noopAsync}
        currentCountryCode="US"
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText("Song One")).toBeInTheDocument();
    expect(screen.getByText("Song Two")).toBeInTheDocument();
  });
});
