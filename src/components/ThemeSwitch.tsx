"use client";

import { useSyncExternalStore } from "react";
import { readThemeChoice, setThemeChoice, THEME_CHANGED, THEME_KEY, type ThemeChoice } from "@/lib/theme";

const OPTIONS: { value: ThemeChoice; label: string; icon: React.ReactNode }[] = [
  { value: "system", label: "Match device", icon: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></> },
  { value: "light", label: "Light", icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> },
  { value: "dark", label: "Dark", icon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /> },
];

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === THEME_KEY || e.key === null) onChange(); };
  window.addEventListener(THEME_CHANGED, onChange);
  window.addEventListener("storage", onStorage);
  return () => { window.removeEventListener(THEME_CHANGED, onChange); window.removeEventListener("storage", onStorage); };
}

/** Light / Dark / Match device. The server doesn't know the choice, so nothing shows as selected until hydration. */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const choice = useSyncExternalStore(subscribe, readThemeChoice, () => null);
  return (
    <div role="group" aria-label="Colour theme" className={`inline-flex items-center gap-0.5 rounded-full border border-line bg-surface p-0.5 ${className}`}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-label={o.label}
          title={o.label}
          aria-pressed={choice === o.value}
          onClick={() => setThemeChoice(o.value)}
          className={`grid h-7 w-7 place-items-center rounded-full transition-colors ${choice === o.value ? "bg-fill text-ink" : "text-muted hover:text-ink"}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{o.icon}</svg>
        </button>
      ))}
    </div>
  );
}
