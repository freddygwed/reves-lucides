// src/lib/confirm.ts
// Boîtes de dialogue qui fonctionnent sur iOS, Android et le web.
// Sur le web, Alert.alert de React Native n'affiche rien : on utilise les
// boîtes du navigateur (window.confirm / window.alert).

import { Alert, Platform } from "react-native";

/** Demande confirmation d'une action destructrice : true si l'utilisateur accepte. */
export function confirmDestructive(
  title: string,
  message: string,
  confirmLabel = "Supprimer",
): Promise<boolean> {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(`${title}\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: "Annuler", style: "cancel", onPress: () => resolve(false) },
        { text: confirmLabel, style: "destructive", onPress: () => resolve(true) },
      ],
      // Android : toucher hors de la boîte la ferme, ce qui vaut « Annuler ».
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Affiche un simple message (ex. une erreur). */
export function showMessage(message: string): void {
  if (Platform.OS === "web") window.alert(message);
  else Alert.alert(message);
}

/** Confirmation commune à tous les écrans qui suppriment un rêve. */
export function confirmDeleteDream(): Promise<boolean> {
  return confirmDestructive(
    "Supprimer ce rêve ?",
    "Il sera définitivement effacé du journal.",
  );
}
