"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "dark";
    }
    return window.localStorage.getItem("theme") === "light" ? "light" : "dark";
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const nextTheme: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => {
        setTheme(nextTheme);
        window.localStorage.setItem("theme", nextTheme);
      }}
      className="inline-flex items-center gap-2 rounded-2xl border border-zinc-300/80 bg-white/80 px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-sm transition hover:bg-white dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:bg-white/15"
      aria-label="Toggle dark mode"
    >
      <Sun className="h-3.5 w-3.5 text-amber-500 dark:hidden" />
      <Moon className="hidden h-3.5 w-3.5 text-blue-300 dark:block" />
      <span>Theme</span>
    </button>
  );
}
