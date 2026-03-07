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
      description="Select a country to explore its trending music. Your selection is saved in the URL for easy sharing."
    >
      <form
        className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]"
        onSubmit={(event) => event.preventDefault()}
      >
        <label className="grid gap-2 text-sm font-medium text-app-foreground">
          <span className="text-app-foreground-secondary">Country</span>
          <div className="relative">
            <select
              className="w-full appearance-none rounded-xl border border-app-border bg-app-surface-strong px-4 py-3.5 pr-10 text-base text-app-foreground shadow-sm transition-all duration-200 hover:border-app-border-strong focus:border-app-primary focus:ring-2 focus:ring-app-primary/20"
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
            <svg
              className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-app-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </label>
        <div className="flex items-end">
          <div
            aria-live="polite"
            className={[
              "flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-all duration-200",
              isLoading
                ? "bg-app-accent text-white"
                : selectedCountry
                  ? "bg-app-success/10 text-app-success"
                  : "bg-app-bg-accent text-app-muted"
            ].join(" ")}
          >
            {isLoading ? (
              <>
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading results...
              </>
            ) : selectedCountry ? (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Showing results for {selectedCountry}
              </>
            ) : (
              "Select a country to explore"
            )}
          </div>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        <UseMyCountry suggestedCountry={suggestedCountry} onUseCountry={onCountryChange} />
      </div>
      <div className="mt-4">
        <RecentCountries
          countryCodes={recentCountries}
          onSelectCountry={onCountryChange}
        />
      </div>
      {hasInvalidCountryParam ? (
        <p className="mt-4 flex items-center gap-2 rounded-lg bg-app-primary/10 px-3 py-2 text-sm text-app-primary-strong">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          URL country code is invalid. Please select a valid country.
        </p>
      ) : null}
    </SectionCard>
  );
}
