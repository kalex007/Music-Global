import { expect, test } from "@playwright/test";

test("smoke: select country, load results, preview, and open", async ({ context, page }) => {
  await page.route("**/api/top?**", async (route) => {
    const url = new URL(route.request().url());
    const country = (url.searchParams.get("country") ?? "US").toUpperCase();

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            provider: "youtube",
            id: "video123",
            rank: 1,
            title: "Smoke Song",
            artist: "Smoke Artist",
            artworkUrl: "https://example.com/smoke.jpg",
            openUrl: "https://www.youtube.com/watch?v=video123",
            preview: { type: "youtube_iframe", urlOrId: "video123" },
            year: "2026"
          }
        ],
        meta: {
          country,
          limit: 25,
          provider: "youtube",
          sourceLabel: "YouTube - Most Popular - Music"
        }
      })
    });
  });

  await page.goto("/");
  await page.selectOption("select[name='country']", "US");
  await expect(page.getByText("Smoke Song")).toBeVisible();

  await page.getByRole("button", { name: "Play 30 second preview" }).click();
  await expect(page.getByText("Now playing preview")).toBeVisible();

  const [newPage] = await Promise.all([
    context.waitForEvent("page"),
    page.getByRole("link", { name: /Open Smoke Song in provider/i }).click()
  ]);

  await newPage.waitForLoadState("domcontentloaded");
  expect(newPage.url()).toContain("youtube.com");
});

