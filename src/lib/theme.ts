/* Colour theme. Visitors pick Light, Dark or System; System (the default, stored as no key at all) follows the device.
   The choice lives in localStorage and the resolved theme goes on <html data-theme>, which globals.css and Tailwind's
   dark: variant key off. THEME_SCRIPT applies it in <head> before the first paint, so a page never flashes the wrong
   colours, and applies it again whenever the choice or the device setting changes. resolveTheme is the same rule in
   TypeScript; tests/unit/theme.test.ts keeps the two in step. */

export type ThemeChoice = "system" | "light" | "dark";
export type Theme = "light" | "dark";

export const THEME_KEY = "surfaced:theme";
export const THEME_CHANGED = "surfaced:theme-changed";
export const THEME_COLOR: Record<Theme, string> = { light: "#ffffff", dark: "#000000" };

export function resolveTheme(choice: string | null, deviceDark: boolean): Theme {
  return choice === "light" || choice === "dark" ? choice : deviceDark ? "dark" : "light";
}

export const THEME_SCRIPT = `(function(){
var K=${JSON.stringify(THEME_KEY)},C=${JSON.stringify(THEME_COLOR)},d=document,m=window.matchMedia("(prefers-color-scheme: dark)");
function apply(){var c=null;try{c=localStorage.getItem(K)}catch(e){}
var t=c==="light"||c==="dark"?c:m.matches?"dark":"light";d.documentElement.setAttribute("data-theme",t);
var meta=d.querySelector('meta[name="theme-color"]');if(!meta){meta=d.createElement("meta");meta.name="theme-color";d.head.appendChild(meta)}
meta.content=C[t]}
apply();m.addEventListener("change",apply);
window.addEventListener("storage",function(e){if(e.key===K||e.key===null)apply()});
window.addEventListener(${JSON.stringify(THEME_CHANGED)},apply)})()`;

export function readThemeChoice(): ThemeChoice {
  try {
    const c = localStorage.getItem(THEME_KEY);
    return c === "light" || c === "dark" ? c : "system";
  } catch {
    return "system";
  }
}

/** Saves the choice and tells the page script to apply it (it also updates every switch on the page). */
export function setThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch { /* storage blocked: nothing can be remembered */ }
  window.dispatchEvent(new Event(THEME_CHANGED));
}
