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
        "rounded-4xl border border-app-border bg-app-surface p-5 shadow-app backdrop-blur sm:p-6",
        className
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {(title || eyebrow || description) && (
        <header className="mb-5 space-y-2">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-accent">
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <h2 className="font-display text-3xl leading-none text-app-foreground">
              {title}
            </h2>
          ) : null}
          {description ? (
            <p className="max-w-2xl text-sm leading-6 text-app-muted">
              {description}
            </p>
          ) : null}
        </header>
      )}
      {children}
    </section>
  );
}

