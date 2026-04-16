import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "outdoor-toilet.theme";

function getSystemDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function loadSaved(): Theme {
  const v = localStorage.getItem(STORAGE_KEY);
  if (v === "light" || v === "dark" || v === "system") return v;
  return "system";
}

export function useDarkMode() {
  const [theme, setTheme] = useState<Theme>(loadSaved);

  const isDark =
    theme === "dark" || (theme === "system" && getSystemDark());

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme, isDark]);

  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      document.documentElement.setAttribute(
        "data-theme",
        mq.matches ? "dark" : "light",
      );
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  function toggle() {
    setTheme((prev) => {
      if (prev === "system") return getSystemDark() ? "light" : "dark";
      return prev === "dark" ? "light" : "dark";
    });
  }

  return { isDark, theme, toggle };
}
