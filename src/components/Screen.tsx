// src/components/Screen.tsx
// Conteneur commun aux écrans des onglets.
// - Sur mobile : respecte la zone sûre (encoche, barre d'état).
// - Sur le web : la barre d'onglets flotte en haut de la page, on laisse donc de la place.
// - Clavier : sur Android (affichage « edge-to-edge »), la fenêtre ne rétrécit pas quand
//   le clavier s'ouvre ; KeyboardAvoidingView réduit donc le contenu de la hauteur du
//   clavier, pour que le champ en cours de saisie et la fin de la liste restent visibles.
// - Grand écran (tablette, web) : le contenu est limité à MAX_CONTENT_WIDTH et centré.

import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemeToggle } from "@/components/ThemeToggle";
import { MAX_CONTENT_WIDTH } from "@/constants/theme";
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
      <KeyboardAvoidingView behavior="padding" style={styles.content}>
        {/* Barre du haut : bouton clair / sombre, aligné à droite. */}
        <View style={styles.topBar}>
          <ThemeToggle />
        </View>
        {children}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // width 100 % + maxWidth : pleine largeur sur téléphone, colonne centrée au-delà.
  content: {
    flex: 1,
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
