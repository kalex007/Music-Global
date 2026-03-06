"use client";

import { countries } from "@/lib/utils/country";

import { RecentCountries } from "@/components/country-select/RecentCountries";
import { UseMyCountry } from "@/components/country-select/UseMyCountry";
import { SectionCard } from "@/components/shared/SectionCard";

type CountrySelectProps = {
  selectedCountry?: string;
  onCountryChange: (countryCode: string) => void;
  isLoading: boolean;
  hasInvalidCountryParam: boolean;
  recentCountries: string[];
  suggestedCountry?: string;
};

export function CountrySelect({
  selectedCountry,
  onCountryChange,
  isLoading,
  hasInvalidCountryParam,
  recentCountries,
  suggestedCountry
}: CountrySelectProps) {
  return (
    <SectionCard
      eyebrow="Discovery"
      title="Choose a country"
      description="Country selection drives URL state and request orchestration. The selected country is always reflected in the address bar for deep-linking."
    >
      <form
        className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="grid gap-2 text-sm font-medium text-app-foreground">
          Country
          <select
            className="w-full rounded-2xl border border-app-border bg-app-surface-strong px-4 py-3 text-base text-app-foreground shadow-sm"
            value={selectedCountry ?? ""}
            aria-describedby="country-select-help"
            name="country"
            onChange={(event) => onCountryChange(event.currentTarget.value)}
          >
            <option value="">Select a country</option>
            {countries.map((country) => (
              <option key={country.code} value={country.code}>
                {country.name} ({country.code})
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="button"
            disabled
            aria-live="polite"
            className="min-h-12 rounded-2xl bg-app-primary px-5 py-3 text-sm font-semibold text-white"
          >
            {isLoading ? "Loading results..." : "Select a country to load results"}
          </button>
        </div>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        <UseMyCountry suggestedCountry={suggestedCountry} onUseCountry={onCountryChange} />
      </div>
      <div className="mt-3">
        <RecentCountries
          countryCodes={recentCountries}
          onSelectCountry={onCountryChange}
        />
      </div>
      <p id="country-select-help" className="mt-3 text-sm text-app-muted">
        Current URL state:{" "}
        <span className="font-semibold text-app-foreground">
          {selectedCountry ?? "none"}
        </span>
      </p>
      {hasInvalidCountryParam ? (
        <p className="mt-2 text-sm text-app-primary-strong">
          URL country code is invalid. Choose a valid country to continue.
        </p>
      ) : null}
    </SectionCard>
  );
}
