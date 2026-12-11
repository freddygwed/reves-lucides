// src/components/DreamList.tsx
// Liste des rêves avec FlatList, le composant de liste de React Native :
// il n'affiche que les lignes visibles et gère le « tirer pour rafraîchir ».

import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/lib/text";
import { DREAM_TYPE_LABELS, type Dream } from "@/types/dream";

type Props = {
  dreams: Dream[];
  /** Optionnel : action au toucher d'un rêve (ex. ouvrir l'écran de modification). */
  onPressDream?: (dream: Dream) => void;
  /** Optionnel : affiche un bouton « Supprimer » sur chaque ligne. */
  onDeleteDream?: (dream: Dream) => void;
  /** Optionnel : « tirer pour rafraîchir ». */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Optionnel : texte affiché quand la liste est vide. */
  emptyText?: string;
};

/** Résumé affiché sous le récit : « 2 déc. 2026 · Lucide · #vol #ville » */
function summary(dream: Dream): string {
  const tags = dream.tags.map((tag) => `#${tag.label}`).join(" ");
  return `${formatDate(dream.dreamDate)} · ${DREAM_TYPE_LABELS[dream.type]} · ${tags}`;
}

export default function DreamList({
  dreams,
  onPressDream,
  onDeleteDream,
  refreshing = false,
  onRefresh,
  emptyText = "Aucun rêve pour le moment.",
}: Props) {
  const theme = useTheme();

  return (
    <FlatList
      data={dreams}
      keyExtractor={(dream) => dream.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      contentContainerStyle={styles.content}
      // Faire défiler la liste ferme le clavier ouvert par la recherche ;
      // un toucher sur un rêve fonctionne même si le clavier est ouvert.
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          {emptyText}
        </Text>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={onPressDream ? () => onPressDream(item) : undefined}
          style={({ pressed }) => [
            styles.row,
            {
              backgroundColor: pressed
                ? theme.backgroundSelected
                : theme.backgroundElement,
            },
          ]}
        >
          <View style={styles.body}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {item.text}
            </Text>
            <Text style={[styles.summary, { color: theme.textSecondary }]}>
              {summary(item)}
            </Text>
          </View>

          {onDeleteDream && (
            // Pressable imbriqué : le toucher supprime sans ouvrir la modification.
            <Pressable
              onPress={() => onDeleteDream(item)}
              accessibilityRole="button"
              accessibilityLabel="Supprimer ce rêve"
              hitSlop={8}
              style={({ pressed }) => [
                styles.deleteButton,
                { borderColor: theme.error, opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text style={[styles.deleteText, { color: theme.error }]}>Supprimer</Text>
            </Pressable>
          )}
        </Pressable>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  row: {
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  body: { flex: 1, gap: 4 },
  deleteButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  deleteText: { fontSize: 13, fontWeight: "600" },
  title: { fontSize: 16, fontWeight: "500" },
  summary: { fontSize: 13 },
  separator: { height: 8 },
  empty: { textAlign: "center", marginTop: 32 },
});
