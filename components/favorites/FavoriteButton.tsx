type FavoriteButtonProps = {
  isFavorite: boolean;
  onToggle: () => void;
};

export function FavoriteButton({ isFavorite, onToggle }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isFavorite ? "Remove from favorites" : "Save to favorites"}
      aria-pressed={isFavorite}
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200",
        isFavorite
          ? "bg-app-accent text-white shadow-sm hover:bg-app-accent-hover"
          : "border border-app-border bg-app-surface-strong text-app-foreground hover:border-app-border-strong hover:bg-app-surface-elevated hover:shadow-sm"
      ].join(" ")}
    >
      <svg
        className={["h-3.5 w-3.5 transition-transform duration-200", isFavorite ? "scale-110" : ""].join(" ")}
        fill={isFavorite ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      {isFavorite ? "Saved" : "Save"}
    </button>
  );
}
