type ShareResult =
  | { method: "web-share"; url: string }
  | { method: "clipboard"; url: string }
  | { method: "manual"; url: string };

export function buildDeepLinkUrl(
  origin: string,
  countryCode: string,
  itemId?: string
): string {
  const url = new URL("/", origin);
  url.searchParams.set("country", countryCode);
  if (itemId) {
    url.searchParams.set("id", itemId);
  }
  return url.toString();
}

export async function shareDeepLink(
  url: string,
  title: string,
  text: string
): Promise<ShareResult> {
  if (
    typeof navigator !== "undefined" &&
    "share" in navigator &&
    typeof navigator.share === "function"
  ) {
    try {
      await navigator.share({ url, title, text });
      return { method: "web-share", url };
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return { method: "manual", url };
      }
    }
  }

  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(url);
      return { method: "clipboard", url };
    } catch {
      return { method: "manual", url };
    }
  }

  return { method: "manual", url };
}

