/**
 * AURORA THEME — theme.js
 * Handles light/dark theme switching, persistence, and system-preference
 * detection. Split from app.js so it can be inlined in <head> later if a
 * zero-flash guarantee is ever needed on a specific page; for now it loads
 * as a regular deferred script and runs its critical bit immediately.
 */

const AuroraTheme = (() => {
  const STORAGE_KEY = "aurora-theme-preference"; // "light" | "dark" | "system"
  const root = document.documentElement;
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  /** Read the user's saved preference, defaulting to "system". */
  function getStoredPreference() {
    try {
      return localStorage.getItem(STORAGE_KEY) || "system";
    } catch (err) {
      // localStorage can throw in private-browsing / disabled-storage modes.
      return "system";
    }
  }

  /** Persist the user's preference. Fails silently if storage is blocked. */
  function storePreference(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (err) {
      /* no-op: theme still applies for the current session */
    }
  }

  /** Resolve "system" down to an actual "light" | "dark" for the DOM. */
  function resolveTheme(preference) {
    if (preference === "system") {
      return mediaQuery.matches ? "dark" : "light";
    }
    return preference;
  }

  /** Apply a resolved theme to the document and notify listeners. */
  function applyTheme(resolvedTheme) {
    root.setAttribute("data-theme", resolvedTheme);
    root.style.colorScheme = resolvedTheme;

    document.dispatchEvent(
      new CustomEvent("aurora:themechange", { detail: { theme: resolvedTheme } })
    );

    // Keep every theme-toggle control in the DOM (header + mobile menu +
    // any future settings panel) in sync, in case more than one exists.
    document.querySelectorAll("[data-theme-toggle]").forEach((toggle) => {
      toggle.setAttribute("aria-pressed", String(resolvedTheme === "dark"));
      toggle.setAttribute(
        "aria-label",
        resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    });
  }

  /** Public: set and persist a new preference ("light" | "dark" | "system"). */
  function setPreference(preference) {
    storePreference(preference);
    applyTheme(resolveTheme(preference));
  }

  /** Public: flip between light and dark (ignores "system" once toggled). */
  function toggle() {
    const current = root.getAttribute("data-theme") || resolveTheme(getStoredPreference());
    setPreference(current === "dark" ? "light" : "dark");
  }

  /** Wire up any element marked [data-theme-toggle] to the toggle action. */
  function bindControls() {
    document.querySelectorAll("[data-theme-toggle]").forEach((toggle) => {
      toggle.addEventListener("click", AuroraTheme.toggle);
    });
  }

  /** React live if the user changes their OS-level preference mid-session,
   *  but only when they haven't explicitly chosen light/dark themselves. */
  function watchSystemPreference() {
    mediaQuery.addEventListener("change", () => {
      if (getStoredPreference() === "system") {
        applyTheme(resolveTheme("system"));
      }
    });
  }

  function init() {
    // The very first paint is already handled by the inline no-JS media
    // query fallback in variables.css; this just makes the resolved theme
    // explicit in data-theme so subsequent renders/toggles are consistent.
    applyTheme(resolveTheme(getStoredPreference()));
    bindControls();
    watchSystemPreference();
  }

  return { init, toggle, setPreference, getStoredPreference };
})();
