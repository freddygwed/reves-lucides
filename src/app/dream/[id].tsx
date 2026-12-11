// src/app/dream/[id].tsx
// Écran « Modifier le rêve » : ouvert depuis le Journal avec l'identifiant du rêve
// dans l'URL (/dream/<id>). Il charge le rêve, pré-remplit le formulaire,
// enregistre les modifications puis revient au Journal.
// (La suppression se fait depuis le Journal.)

import { router, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import DreamForm from "@/components/DreamForm";
import { dreamToInput, getDream, updateDream } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import type { Dream } from "@/types/dream";

export default function EditDreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();

  // undefined = chargement en cours, null = rêve introuvable
  const [dream, setDream] = useState<Dream | null | undefined>(undefined);

  useEffect(() => {
    let active = true; // évite de modifier l'état si l'écran est quitté avant la fin
    getDream(db, id)
      .then((result) => {
        if (active) setDream(result);
      })
      .catch((error) => {
        console.error(error);
        if (active) setDream(null);
      });
    return () => {
      active = false;
    };
  }, [db, id]);

  const backToJournal = () => {
    // Le Journal se recharge tout seul quand il redevient visible (useFocusEffect).
    if (router.canGoBack()) router.back();
    else router.navigate("/journal"); // ex. écran ouvert directement par un lien
  };

  if (dream === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  if (dream === null) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.textSecondary }}>Ce rêve n’existe pas.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Le formulaire n'est affiché qu'une fois le rêve chargé :
          il lit initialValue seulement à sa création. */}
      <DreamForm
        initialValue={dreamToInput(dream)}
        submitLabel="Enregistrer les modifications"
        onSubmit={async (input) => {
          await updateDream(db, dream.id, input);
          backToJournal();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
