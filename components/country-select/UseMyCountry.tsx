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
      className="rounded-xl border border-app-border bg-white/70 px-3 py-2 text-xs font-semibold text-app-foreground transition hover:border-app-border-strong"
    >
      Use my country ({name})
    </button>
  );
}

