// src/lib/theme-preference.ts
// Mémorise le thème choisi (clair / sombre) entre deux lancements — version Android / iOS.
// Stockage clé-valeur d'expo-sqlite (fichier séparé de journal.db).
// La version web est dans theme-preference.web.ts.

import Storage from "expo-sqlite/kv-store";

export type ColorScheme = "light" | "dark";

const KEY = "color-scheme";

/** Thème enregistré, ou null si l'utilisateur n'a encore rien choisi (on suit le système). */
export function loadThemePreference(): ColorScheme | null {
  try {
    const value = Storage.getItemSync(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

export function saveThemePreference(scheme: ColorScheme): void {
  try {
    Storage.setItemSync(KEY, scheme);
  } catch (error) {
    console.error(error);
  }
}
