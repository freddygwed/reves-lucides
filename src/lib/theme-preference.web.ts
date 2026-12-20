// src/lib/theme-preference.web.ts
// Mémorise le thème choisi — version web : localStorage du navigateur.
// (On évite ici SQLite : sur le web, chaque base ouverte verrouille un fichier.)

export type ColorScheme = "light" | "dark";

const KEY = "color-scheme";

export function loadThemePreference(): ColorScheme | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null; // ex. stockage désactivé par le navigateur
  }
}

export function saveThemePreference(scheme: ColorScheme): void {
  try {
    window.localStorage.setItem(KEY, scheme);
  } catch {
    // Le choix ne sera simplement pas mémorisé.
  }
}
