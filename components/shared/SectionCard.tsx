type SectionCardProps = {
  title?: string;
  eyebrow?: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
};

export function SectionCard({
  title,
  eyebrow,
  description,
  className,
  children
}: SectionCardProps) {
  return (
    <section
      className={[
        "rounded-3xl border border-app-border bg-app-surface p-5 shadow-app transition-shadow duration-300 hover:shadow-lg sm:p-7",
        className
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {(title || eyebrow || description) && (
        <header className="mb-6 space-y-2">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-app-accent">
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <h2 className="font-display text-2xl leading-tight text-app-foreground sm:text-3xl">
              {title}
            </h2>
          ) : null}
          {description ? (
            <p className="max-w-xl text-sm leading-relaxed text-app-muted">
              {description}
            </p>
          ) : null}
        </header>
      )}
      {children}
    </section>
  );
}

