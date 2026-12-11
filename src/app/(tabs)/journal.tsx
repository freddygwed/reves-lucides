// src/app/(tabs)/journal.tsx
// Onglet « Journal » : les filtres de recherche, puis la liste des rêves.

import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useRef, useState } from "react";

import DreamFilters from "@/components/DreamFilters";
import DreamList from "@/components/DreamList";
import { Screen } from "@/components/Screen";
import {
  deleteDream,
  searchDreams,
  type DreamFilters as Filters,
} from "@/data/dream-repository";
import { confirmDeleteDream, showMessage } from "@/lib/confirm";
import type { Dream } from "@/types/dream";

export default function JournalScreen() {
  const db = useSQLiteContext(); // base ouverte par <SQLiteProvider> (layout racine)
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<Filters>({}); // vide = tous les rêves

  // Numéro de la dernière recherche lancée : si l'utilisateur tape vite, une
  // ancienne recherche peut finir après une plus récente ; on ignore alors son résultat.
  const lastSearch = useRef(0);

  // `load` dépend des filtres : elle change à chaque modification de filtre.
  const load = useCallback(async () => {
    const searchId = ++lastSearch.current;
    try {
      const result = await searchDreams(db, filters);
      if (searchId === lastSearch.current) setDreams(result);
    } catch (error) {
      console.error(error);
    }
  }, [db, filters]);

  const handleDelete = async (dream: Dream) => {
    if (!(await confirmDeleteDream())) return;
    try {
      await deleteDream(db, dream.id);
      // Retire la ligne tout de suite, sans relire toute la base.
      setDreams((current) => current.filter((d) => d.id !== dream.id));
    } catch (error) {
      console.error(error);
      showMessage("La suppression a échoué. Réessaie.");
    }
  };

  // useFocusEffect relance la recherche :
  // - quand l'onglet redevient visible (ex. après l'ajout d'un rêve) ;
  // - quand `load` change, c'est-à-dire à chaque changement de filtre.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <DreamFilters value={filters} onChange={setFilters} />
      <DreamList
        dreams={dreams}
        // Toucher un rêve ouvre son écran de modification : /dream/<id>
        onPressDream={(dream) =>
          router.push({ pathname: "/dream/[id]", params: { id: dream.id } })
        }
        onDeleteDream={handleDelete}
        emptyText={
          Object.values(filters).some(Boolean)
            ? "Aucun rêve ne correspond à la recherche."
            : undefined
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
