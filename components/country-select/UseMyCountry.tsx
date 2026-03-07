import { getCountryName } from "@/lib/utils/country";

type UseMyCountryProps = {
  suggestedCountry?: string;
  onUseCountry: (countryCode: string) => void;
};

export function UseMyCountry({ suggestedCountry, onUseCountry }: UseMyCountryProps) {
  if (!suggestedCountry) {
    return null;
  }

  const name = getCountryName(suggestedCountry) ?? suggestedCountry;

  return (
    <button
      type="button"
      onClick={() => onUseCountry(suggestedCountry)}
      className="inline-flex items-center gap-2 rounded-full bg-app-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-app-accent-hover hover:shadow-md"
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      Use my location ({name})
    </button>
  );
}

