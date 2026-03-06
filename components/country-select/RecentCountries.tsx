import { getCountryName } from "@/lib/utils/country";

type RecentCountriesProps = {
  countryCodes: string[];
  onSelectCountry: (countryCode: string) => void;
};

export function RecentCountries({
  countryCodes,
  onSelectCountry
}: RecentCountriesProps) {
  if (countryCodes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-app-muted">
        Recent countries
      </p>
      <div className="flex flex-wrap gap-2">
        {countryCodes.map((countryCode) => (
          <button
            key={countryCode}
            type="button"
            onClick={() => onSelectCountry(countryCode)}
            className="rounded-xl border border-app-border bg-white/70 px-3 py-1.5 text-xs font-semibold text-app-foreground transition hover:border-app-border-strong"
          >
            {getCountryName(countryCode) ?? countryCode} ({countryCode})
          </button>
        ))}
      </div>
    </div>
  );
}

