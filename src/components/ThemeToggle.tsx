// src/components/ThemeToggle.tsx
// Bouton qui bascule entre mode clair et mode sombre.
// L'icône montre le mode vers lequel on va : une lune en mode clair
// (« passer en sombre »), un soleil en mode sombre (« passer en clair »).
// Icônes : SF Symbols sur iOS, Material Symbols sur Android et le web (expo-symbols).

import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet } from "react-native";

import { setColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";

export function ThemeToggle() {
  const theme = useTheme();
  const isDark = theme.scheme === "dark";
  const label = isDark ? "Passer en mode clair" : "Passer en mode sombre";

  return (
    <Pressable
      onPress={() => setColorScheme(isDark ? "light" : "dark")}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed
            ? theme.backgroundSelected
            : theme.backgroundElement,
        },
      ]}
    >
      <SymbolView
        name={
          isDark
            ? { ios: "sun.max.fill", android: "light_mode", web: "light_mode" }
            : { ios: "moon.fill", android: "dark_mode", web: "dark_mode" }
        }
        size={22}
        tintColor={theme.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Bouton rond de 40 px : assez grand pour être touché facilement.
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
