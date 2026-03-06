import type { CountryOption } from "@/types/country";

export const countries: CountryOption[] = [
  { code: "AR", name: "Argentina" },
  { code: "AU", name: "Australia" },
  { code: "BR", name: "Brazil" },
  { code: "CA", name: "Canada" },
  { code: "CO", name: "Colombia" },
  { code: "DE", name: "Germany" },
  { code: "ES", name: "Spain" },
  { code: "FR", name: "France" },
  { code: "GB", name: "United Kingdom" },
  { code: "IN", name: "India" },
  { code: "IT", name: "Italy" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "MX", name: "Mexico" },
  { code: "NG", name: "Nigeria" },
  { code: "NL", name: "Netherlands" },
  { code: "PH", name: "Philippines" },
  { code: "SE", name: "Sweden" },
  { code: "TR", name: "Turkey" },
  { code: "US", name: "United States" },
  { code: "ZA", name: "South Africa" }
];

const countryCodes = new Set(countries.map((country) => country.code));

export function isSupportedCountryCode(value: string): boolean {
  return countryCodes.has(value.toUpperCase());
}

export function getCountryName(code: string): string | undefined {
  const normalizedCode = code.toUpperCase();

  return countries.find((country) => country.code === normalizedCode)?.name;
}

