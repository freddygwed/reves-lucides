// src/app/_layout.tsx
// Layout racine : ouvre la base SQLite puis affiche la pile de navigation.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DATABASE_NAME, migrateDatabase } from "@/data/database";
// Notre hook (pas celui de react-native) : il tient compte du bouton clair / sombre.
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    // SQLiteProvider ouvre la base et exécute les migrations avant d'afficher l'app.
    // Chaque écran récupère ensuite la base avec useSQLiteContext().
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* Écran de modification, empilé au-dessus des onglets (avec bouton retour). */}
          <Stack.Screen
            name="dream/[id]"
            options={{
              title: "Modifier le rêve",
              headerRight: () => <ThemeToggle />, // bouton clair / sombre dans l'en-tête
            }}
          />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
