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
  listTags,
  searchDreams,
  type DreamFilters as Filters,
} from "@/data/dream-repository";
import { confirmDeleteDream, showMessage } from "@/lib/confirm";
import type { Dream, Tag } from "@/types/dream";

export default function JournalScreen() {
  const db = useSQLiteContext(); // base ouverte par <SQLiteProvider> (layout racine)
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState<Filters>({}); // vide = tous les rêves
  const [tags, setTags] = useState<Tag[]>([]); // proposés dans le filtre par tag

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

  // Les tags ne dépendent pas des filtres : on ne les recharge pas à chaque frappe.
  const loadTags = useCallback(async () => {
    try {
      const result = await listTags(db);
      setTags(result);
      // Si le tag filtré n'existe plus (son dernier rêve a été supprimé), on retire le filtre.
      setFilters((current) =>
        current.tagId && !result.some((tag) => tag.id === current.tagId)
          ? { ...current, tagId: undefined }
          : current,
      );
    } catch (error) {
      console.error(error);
    }
  }, [db]);

  const handleDelete = async (dream: Dream) => {
    if (!(await confirmDeleteDream())) return;
    try {
      await deleteDream(db, dream.id);
      // Retire la ligne tout de suite, sans relire toute la base.
      setDreams((current) => current.filter((d) => d.id !== dream.id));
      loadTags(); // un tag peut ne plus être utilisé par aucun rêve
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

  // Les tags sont rechargés quand l'onglet redevient visible
  // (un rêve ajouté ou modifié peut avoir de nouveaux tags).
  useFocusEffect(
    useCallback(() => {
      loadTags();
    }, [loadTags]),
  );

  return (
    <Screen>
      <DreamFilters value={filters} tags={tags} onChange={setFilters} />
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
          await Promise.all([load(), loadTags()]);
          setRefreshing(false);
        }}
      />
    </Screen>
  );
}
