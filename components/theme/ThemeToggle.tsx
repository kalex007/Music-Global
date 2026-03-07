"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cycleTheme = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  const getLabel = () => {
    if (theme === "system") return "System";
    if (theme === "dark") return "Dark";
    return "Light";
  };

  // Render a placeholder with the same dimensions to prevent layout shift
  if (!mounted) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-app-border bg-app-surface-strong px-3 py-2">
        <span className="h-4 w-4" />
        <span className="min-w-[3.5rem] text-xs font-semibold text-transparent">Light</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="inline-flex items-center gap-2 rounded-full border border-app-border bg-app-surface-strong px-3 py-2 text-xs font-semibold text-app-foreground shadow-sm transition-all duration-200 hover:border-app-border-strong hover:shadow-md"
      aria-label={`Current theme: ${getLabel()}. Click to change.`}
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        {/* Sun icon */}
        <svg
          className={[
            "absolute h-4 w-4 transition-all duration-300",
            resolvedTheme === "dark"
              ? "rotate-90 scale-0 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          ].join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        {/* Moon icon */}
        <svg
          className={[
            "absolute h-4 w-4 transition-all duration-300",
            resolvedTheme === "dark"
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0"
          ].join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
      <span className="min-w-[3.5rem]">{getLabel()}</span>
      {theme === "system" && (
        <svg
          className="h-3 w-3 text-app-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      )}
    </button>
  );
}
