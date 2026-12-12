export const THEMES = ["light", "dark", "system"];

const STORAGE_KEY = "theme";
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

export const getTheme = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return THEMES.includes(stored) ? stored : "system";
};

const applyTheme = (theme) => {
  const resolved = theme === "system" ? (darkQuery.matches ? "dark" : "light") : theme;
  document.documentElement.dataset.theme = resolved;
};

export const saveTheme = (theme) => {
  localStorage.setItem(STORAGE_KEY, theme);
  applyTheme(theme);
};

export const initTheme = () => {
  applyTheme(getTheme());
  darkQuery.addEventListener("change", () => applyTheme(getTheme()));
};
