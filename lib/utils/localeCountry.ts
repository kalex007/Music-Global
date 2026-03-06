import { isSupportedCountryCode } from "@/lib/utils/country";

export function detectCountryFromLocale(locale: string): string | undefined {
  const parts = locale.split("-");
  if (parts.length < 2) {
    return undefined;
  }

  const countryCode = parts[parts.length - 1].toUpperCase();
  return isSupportedCountryCode(countryCode) ? countryCode : undefined;
}

