import { SectionCard } from "@/components/shared/SectionCard";

type AppShellProps = {
  intro: string;
  statusItems: Array<{ label: string; value: string }>;
  children: React.ReactNode;
};

export function AppShell({ intro, statusItems, children }: AppShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <SectionCard className="overflow-hidden">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.75fr)]">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-app-accent">
              Portfolio Demo
            </p>
            <div className="space-y-3">
              <h1 className="max-w-3xl font-display text-5xl leading-none text-app-foreground sm:text-6xl">
                Music Global
              </h1>
              <p className="max-w-2xl text-balance text-base leading-7 text-app-muted sm:text-lg">
                {intro}
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {statusItems.map((item) => (
              <div
                key={item.label}
                className="rounded-3xl border border-app-border bg-app-surface-strong px-4 py-4 shadow-app"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-app-muted">
                  {item.label}
                </p>
                <p className="mt-2 text-sm font-medium text-app-foreground">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
      {children}
    </main>
  );
}

