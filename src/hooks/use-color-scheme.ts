// src/hooks/use-color-scheme.ts
// Thème de l'application : celui choisi par l'utilisateur (bouton ThemeToggle),
// sinon celui du système. Tous les écrans passent par ce hook (via useTheme).

import { useSyncExternalStore } from "react";
import {
  Appearance,
  Platform,
  useColorScheme as useSystemColorScheme,
} from "react-native";

import {
  loadThemePreference,
  saveThemePreference,
  type ColorScheme,
} from "@/lib/theme-preference";

export type { ColorScheme };

// Choix de l'utilisateur, partagé par toute l'app (null = suivre le système).
let preference: ColorScheme | null = loadThemePreference();
const listeners = new Set<() => void>();

/**
 * Sur Android / iOS, on impose aussi le thème aux éléments natifs
 * (barre d'onglets, sélecteur de date…). Le web n'a pas cette fonction :
 * là, seul notre hook fait foi.
 */
function applyToNative(scheme: ColorScheme) {
  if (Platform.OS !== "web") Appearance.setColorScheme(scheme);
}
if (preference) applyToNative(preference);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getPreference = () => preference;

/** Change le thème de toute l'application et mémorise le choix. */
export function setColorScheme(scheme: ColorScheme): void {
  preference = scheme;
  saveThemePreference(scheme);
  applyToNative(scheme);
  listeners.forEach((listener) => listener()); // réaffiche les composants abonnés
}

/** Thème actif : le choix de l'utilisateur, sinon celui du système. */
export function useColorScheme(): ColorScheme {
  const system = useSystemColorScheme();
  const chosen = useSyncExternalStore(subscribe, getPreference, getPreference);
  return chosen ?? (system === "dark" ? "dark" : "light");
}
