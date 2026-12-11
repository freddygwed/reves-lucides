// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves enregistrés.

import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";

import DreamList from "@/components/DreamList";
import { Screen } from "@/components/Screen";
import { searchDreams } from "@/data/dream-repository";
import type { Dream } from "@/types/dream";

export default function JournalScreen() {
  const db = useSQLiteContext(); // base ouverte par <SQLiteProvider> (layout racine)
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setDreams(await searchDreams(db)); // sans filtre : tous les rêves
    } catch (error) {
      console.error(error);
    }
  }, [db]);

  // useFocusEffect : recharge la liste à chaque fois que l'onglet redevient visible
  // (par exemple après l'ajout d'un rêve dans l'autre onglet).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <DreamList
        dreams={dreams}
        // Toucher un rêve ouvre son écran de modification : /dream/<id>
        onPressDream={(dream) =>
          router.push({ pathname: "/dream/[id]", params: { id: dream.id } })
        }
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await load();
          setRefreshing(false);
        }}
      />
    </Screen>
  );
}
