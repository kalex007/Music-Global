"use client";

import { SectionCard } from "@/components/shared/SectionCard";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

type AppShellProps = {
  intro: string;
  statusItems: Array<{ label: string; value: string }>;
  children: React.ReactNode;
};

export function AppShell({ intro, statusItems, children }: AppShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <SectionCard className="overflow-hidden animate-fade-in">
        <div className="mb-6 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full bg-app-accent/10 px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-app-accent animate-pulse" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-app-accent">
              Explore Music Worldwide
            </span>
          </div>
          <ThemeToggle />
        </div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,0.6fr)]">
          <div className="space-y-4">
            <h1 className="max-w-3xl font-display text-5xl leading-[1.05] tracking-tight text-app-foreground sm:text-6xl lg:text-7xl">
              Music Global
            </h1>
            <p className="max-w-xl text-pretty text-base leading-relaxed text-app-muted sm:text-lg">
              {intro}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {statusItems.map((item, index) => (
              <div
                key={item.label}
                className="group rounded-2xl border border-app-border bg-app-surface-strong p-4 shadow-sm transition-all duration-300 hover:border-app-border-strong hover:shadow-app"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-app-muted">
                  {item.label}
                </p>
                <p className="mt-1.5 text-sm font-medium text-app-foreground">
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

