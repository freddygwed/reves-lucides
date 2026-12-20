// src/components/SelectField.android.tsx
// Liste déroulante (choix unique) — version Android.
// Le Picker d'Expo UI ne se stylise pas sur Android (champ gris Material).
// Ici on reproduit l'aspect de la version web avec React Native :
// un champ à bordure fine et une flèche, qui ouvre la liste des choix.

import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { SelectFieldProps } from "@/components/SelectField";
import { useTheme } from "@/hooks/use-theme";

export function SelectField<T extends string>({
  options,
  labels,
  value,
  onChange,
  accessibilityLabel,
}: SelectFieldProps<T>) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${accessibilityLabel} : ${labels[value]}`}
        style={[
          styles.field,
          { borderColor: theme.border, backgroundColor: theme.background },
        ]}
      >
        <Text
          style={[styles.value, { color: theme.text }]}
          numberOfLines={1} // libellé trop long (ex. tag) → « … » au lieu de passer à la ligne
        >
          {labels[value]}
        </Text>
        <Text style={[styles.arrow, { color: theme.textSecondary }]}>⌄</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        {/* Toucher le fond ferme la liste */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View
            style={[
              styles.menu,
              { backgroundColor: theme.background, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.menuTitle, { color: theme.textSecondary }]}>
              {accessibilityLabel}
            </Text>
            {/* ScrollView : avec beaucoup d'options (ex. les tags), la liste défile
                au lieu de sortir de l'écran. Le titre reste visible en haut. */}
            <ScrollView style={styles.options}>
              {options.map((option) => {
                const selected = option === value;
                return (
                  <Pressable
                    key={option}
                    onPress={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={({ pressed }) => [
                      styles.option,
                      (pressed || selected) && {
                        backgroundColor: theme.backgroundElement,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        { color: theme.text },
                        selected && styles.optionSelected,
                      ]}
                    >
                      {labels[option]}
                    </Text>
                    {selected ? (
                      <Text style={{ color: theme.text }}>✓</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between", // flèche à droite quand le champ est élargi
    gap: 8,
    minHeight: 40, // minHeight : le champ grandit si la police du téléphone est agrandie
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  value: { fontSize: 14, flexShrink: 1 },
  arrow: { fontSize: 16, marginTop: -6 },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 32,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  // maxHeight : le menu ne dépasse jamais l'écran (marges du fond comprises).
  // maxWidth : sur tablette, le menu ne s'étire pas sur toute la largeur.
  menu: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 8,
    maxHeight: "100%",
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  options: { flexGrow: 0 }, // hauteur du contenu tant qu'il tient, défilement au-delà
  menuTitle: { fontSize: 13, paddingHorizontal: 16, paddingVertical: 8 },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionText: { fontSize: 15 },
  optionSelected: { fontWeight: "600" },
});
