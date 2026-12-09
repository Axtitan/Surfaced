import { describe, expect, it } from "vitest";
import { resolveTheme, THEME_CHANGED, THEME_COLOR, THEME_KEY, THEME_SCRIPT } from "@/lib/theme";

/* Runs the inline <head> script against small stand-ins for the browser objects it touches. */
function runScript(stored: string | null, deviceDark: boolean, opts: { storageThrows?: boolean } = {}) {
  const attrs: Record<string, string> = {};
  const meta = { name: "", content: "" };
  const winListeners: Record<string, ((e: { key: string | null }) => void)[]> = {};
  const mediaListeners: (() => void)[] = [];
  const media = { matches: deviceDark, addEventListener: (_: string, fn: () => void) => mediaListeners.push(fn) };
  const store = { value: stored };
  const localStorage = { getItem: (k: string) => { if (opts.storageThrows) throw new Error("blocked"); return k === THEME_KEY ? store.value : null; } };
  const document = {
    documentElement: { setAttribute: (k: string, v: string) => { attrs[k] = v; } },
    head: { appendChild: () => { /* the created meta is the one below */ } },
    querySelector: () => null,
    createElement: () => meta,
  };
  const window = {
    matchMedia: () => media,
    addEventListener: (type: string, fn: (e: { key: string | null }) => void) => { (winListeners[type] ??= []).push(fn); },
  };
  new Function("window", "document", "localStorage", THEME_SCRIPT)(window, document, localStorage);
  return {
    theme: () => attrs["data-theme"],
    color: () => meta.content,
    setDevice: (dark: boolean) => { media.matches = dark; mediaListeners.forEach((fn) => fn()); },
    setStored: (v: string | null, key: string | null = THEME_KEY) => { store.value = v; winListeners.storage?.forEach((fn) => fn({ key })); },
    // The switch in this tab writes storage (no storage event in the same tab) and then fires THEME_CHANGED.
    chooseHere: (v: string | null) => { store.value = v; winListeners[THEME_CHANGED]?.forEach((fn) => fn({ key: null })); },
  };
}

describe("theme", () => {
  it("resolves a choice, or the device setting when there is none", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme("purple", true)).toBe("dark");
  });

  it("the head script applies the same rule as resolveTheme, and sets the browser theme colour", () => {
    for (const stored of [null, "light", "dark", "nonsense"]) {
      for (const deviceDark of [false, true]) {
        const page = runScript(stored, deviceDark);
        const want = resolveTheme(stored, deviceDark);
        expect(page.theme(), `${stored} / ${deviceDark}`).toBe(want);
        expect(page.color()).toBe(THEME_COLOR[want]);
      }
    }
  });

  it("follows the device while nothing is chosen, and ignores it once something is", () => {
    const page = runScript(null, false);
    page.setDevice(true);
    expect(page.theme()).toBe("dark");
    page.setStored("light");
    expect(page.theme()).toBe("light");
    page.setDevice(false);
    page.setDevice(true);
    expect(page.theme()).toBe("light");
  });

  it("re-applies when the switch changes the choice in this tab or another one", () => {
    const page = runScript(null, false);
    page.setStored("dark", "some:other-key");
    expect(page.theme()).toBe("light");
    page.setStored("dark");
    expect(page.theme()).toBe("dark");
    page.setStored(null, null);
    expect(page.theme()).toBe("light");
    const here = runScript(null, false);
    here.chooseHere("dark");
    expect(here.theme()).toBe("dark");
    expect(here.color()).toBe(THEME_COLOR.dark);
  });

  it("falls back to the device setting when storage is blocked", () => {
    expect(runScript("dark", false, { storageThrows: true }).theme()).toBe("light");
    expect(runScript(null, true, { storageThrows: true }).theme()).toBe("dark");
  });
});
