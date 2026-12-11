// src/components/Screen.tsx
// Conteneur commun aux écrans des onglets.
// - Sur mobile : respecte la zone sûre (encoche, barre d'état).
// - Sur le web : la barre d'onglets flotte en haut de la page, on laisse donc de la place.
// - Clavier : sur Android (affichage « edge-to-edge »), la fenêtre ne rétrécit pas quand
//   le clavier s'ouvre ; KeyboardAvoidingView réduit donc le contenu de la hauteur du
//   clavier, pour que le champ en cours de saisie et la fin de la liste restent visibles.

import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/use-theme";

export function Screen({ children }: { children: ReactNode }) {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={["top"]}
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: Platform.OS === "web" ? 72 : 0,
      }}
    >
      {/* behavior="padding" sur les deux plateformes (recommandation Expo). */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        {children}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
