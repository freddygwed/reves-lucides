// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal.
// Fichier fourni partiellement : la recherche par mots-clés est fournie,
// les filtres par type et par tonalité reprennent les listes de DreamForm ;
// le filtre par tag reste à ajouter.

import { Column, Host, TextInput, useNativeState } from "@expo/ui";
import { StyleSheet, Text, View } from "react-native";

import { SelectField } from "@/components/SelectField";
import type { DreamFilters as Filters } from "@/data/dream-repository";
import { useTheme } from "@/hooks/use-theme";
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  TONE_LABELS,
  TONES,
  type DreamType,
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
  onChange: (filters: Filters) => void;
};

export default function DreamFilters({ value, onChange }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? "");

  return (
    <View style={styles.container}>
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
            style={{ width: "100%" }}
          />
        </Column>
      </Host>

      {/* Mêmes listes déroulantes que DreamForm (voir SelectField.tsx et
          SelectField.android.tsx), placées hors du Host comme dans le formulaire. */}
      <View style={styles.selects}>
        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.text }]}>Type</Text>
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

        <View style={styles.row}>
          <Text style={[styles.label, { color: theme.text }]}>Tonalité</Text>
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

        {/* À compléter : un SelectField pour le filtre par tag, avec une option « Tous ». */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  // Les deux listes côte à côte, et l'une sous l'autre si l'écran est trop étroit.
  selects: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { fontSize: 14 },
});
