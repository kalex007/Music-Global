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
        "rounded-xl px-3 py-2 text-xs font-semibold transition",
        isFavorite
          ? "bg-app-accent text-white"
          : "border border-app-border text-app-foreground hover:bg-white/70"
      ].join(" ")}
    >
      {isFavorite ? "Saved" : "Save"}
    </button>
  );
}
