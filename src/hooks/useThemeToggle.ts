import { useEffect, useState } from "react";

// CONSTANTS
const THEME_STORAGE_KEY = "theme";

// HELPER FUNCTIONS
// Reads the saved theme; when nothing is saved or storage is unreadable it falls back to the given default
const getStoredIsLight = (defaultIsLight: boolean) => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);

    if (stored === "light") return true;
    if (stored === "dark") return false;
    return defaultIsLight;
  } catch {
    return defaultIsLight;
  }
};

// Light/dark theme for a layout. The choice is saved in localStorage and shared by every layout that uses this hook.
// Without a saved choice the theme is dark, unless defaultIsLight is true (the wallboard starts light).
// NOTE: the class goes on <html> so portaled content (dialogs, toasts) is themed too. It is removed when the layout unmounts.
function useThemeToggle(defaultIsLight = false) {
  // VARS
  const [isLight, setIsLight] = useState(() =>
    getStoredIsLight(defaultIsLight),
  );

  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", isLight);
    return () => document.documentElement.classList.remove("theme-light");
  }, [isLight]);

  // FUNCTIONS
  const toggleTheme = () => {
    const next = !isLight;
    setIsLight(next);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "light" : "dark");
    } catch {
      // NOTE: storage can be blocked (private mode); the theme still switches for this session
    }
  };

  return { isLight, toggleTheme };
}

export { useThemeToggle };
