import { loadSetting, saveSetting } from "./storage.js";

export function initialTheme() {
  const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return loadSetting("theme", ["light", "dark"]) ?? system;
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

export function saveTheme(theme) {
  applyTheme(theme);
  saveSetting("theme", theme);
}
