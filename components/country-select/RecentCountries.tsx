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
    <div className="space-y-2.5">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-app-muted">
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Recent countries
      </p>
      <div className="flex flex-wrap gap-2">
        {countryCodes.map((countryCode, index) => (
          <button
            key={countryCode}
            type="button"
            onClick={() => onSelectCountry(countryCode)}
            className="rounded-full border border-app-border bg-app-surface-strong px-3 py-1.5 text-xs font-semibold text-app-foreground shadow-sm transition-all duration-200 hover:border-app-border-strong hover:shadow-md animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {getCountryName(countryCode) ?? countryCode}
          </button>
        ))}
      </div>
    </div>
  );
}

