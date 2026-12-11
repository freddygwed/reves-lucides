// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal.
// Fichier fourni partiellement : la recherche par mots-clés est fournie,
// les filtres par type, par tonalité et par tag reprennent les listes de DreamForm.

import { Column, Host, TextInput, useNativeState } from "@expo/ui";
import { Platform, StyleSheet, Text, View } from "react-native";

import { SelectField } from "@/components/SelectField";
import type { DreamFilters as Filters } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  TONE_LABELS,
  TONES,
  type DreamType,
  type Tag,
  type Tone,
} from "@/types/dream";

// Option « Tous » ajoutée en tête de chaque liste : elle désactive le filtre.
// SelectField attend une valeur texte, d'où cette valeur spéciale.
const ALL = "tous";
type All = typeof ALL;

const TYPE_OPTIONS = [ALL, ...DREAM_TYPES] as const;
const TYPE_LABELS: Record<DreamType | All, string> = { [ALL]: "Tous", ...DREAM_TYPE_LABELS };

const TONE_OPTIONS = [ALL, ...TONES] as const;
const TONE_LABELS_WITH_ALL: Record<Tone | All, string> = { [ALL]: "Toutes", ...TONE_LABELS };

type Props = {
  value: Filters;
  /** Tags proposés dans le filtre par tag (chargés par le Journal avec listTags). */
  tags: Tag[];
  onChange: (filters: Filters) => void;
};

export default function DreamFilters({ value, tags, onChange }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? "");

  // Les options du filtre par tag sont les identifiants ; on affiche les libellés.
  const tagOptions = [ALL, ...tags.map((tag) => tag.id)];
  const tagLabels: Record<string, string> = { [ALL]: "Tous" };
  for (const tag of tags) tagLabels[tag.id] = `#${tag.label}`;

  // Sur Android, le champ Compose n'a pas de cadre : on ajoute le même que dans DreamForm.
  // Sur iOS et le web, Expo UI dessine déjà la bordure.
  const searchStyle = Platform.select({
    android: {
      width: "100%",
      padding: 12,
      borderWidth: 1,
      borderRadius: 8,
      borderColor: theme.border,
    } as const,
    default: { width: "100%" } as const,
  });

  return (
    <View style={[styles.container, { borderColor: theme.border }]}>
      {/* 1. Recherche par mots-clés */}
      <Host
        matchContents={{ vertical: true }}
        colorScheme={theme.scheme}
        style={{ width: "100%" }}
      >
        <Column spacing={8} style={{ width: "100%" }}>
          {/* Chaque frappe met à jour les filtres : le Journal relance alors la recherche. */}
          <TextInput
            value={query}
            onChangeText={(text) => onChange({ ...value, query: text })}
            placeholder="Rechercher : mot-clé, personnage, tag…"
            accessibilityLabel="Rechercher"
            autoCapitalize="none"
            style={searchStyle}
          />
        </Column>
      </Host>

      {/* 2. Filtres : un encadré distinct de la recherche, trois colonnes égales.
          Mêmes listes déroulantes que DreamForm (SelectField.tsx / .android.tsx),
          placées hors du Host comme dans le formulaire. */}
      <View style={[styles.filters, { backgroundColor: theme.backgroundElement }]}>
        <Text style={[styles.title, { color: theme.textSecondary }]}>Filtres</Text>

        <View style={styles.columns}>
          <View style={styles.column}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Type</Text>
            <SelectField
              options={TYPE_OPTIONS}
              labels={TYPE_LABELS}
              value={value.type ?? ALL}
              onChange={(type) =>
                onChange({ ...value, type: type === ALL ? undefined : type })
              }
              accessibilityLabel="Filtrer par type de rêve"
            />
          </View>

          <View style={styles.column}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Tonalité</Text>
            <SelectField
              options={TONE_OPTIONS}
              labels={TONE_LABELS_WITH_ALL}
              value={value.tone ?? ALL}
              onChange={(tone) =>
                onChange({ ...value, tone: tone === ALL ? undefined : tone })
              }
              accessibilityLabel="Filtrer par tonalité"
            />
          </View>

          <View style={styles.column}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Tag</Text>
            <SelectField
              options={tagOptions}
              labels={tagLabels}
              value={value.tagId ?? ALL}
              onChange={(tagId) =>
                onChange({ ...value, tagId: tagId === ALL ? undefined : tagId })
              }
              accessibilityLabel="Filtrer par tag"
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Trait fin sous l'en-tête : sépare recherche + filtres de la liste des rêves.
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filters: { borderRadius: 12, padding: 12, gap: 8 },
  title: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  // Trois colonnes de même largeur, libellé au-dessus de la liste.
  columns: { flexDirection: "row", gap: 8 },
  column: { flex: 1, gap: 4 },
  label: { fontSize: 13 },
});
