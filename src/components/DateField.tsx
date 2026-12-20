// src/components/DateField.tsx
// Sélecteur de date natif : boîte de dialogue Material 3 sur Android,
// sélecteur compact sur iOS. La version web est dans DateField.web.tsx :
// Metro choisit automatiquement le bon fichier selon la plateforme.

import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { formatDate } from "@/lib/text";

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

export function DateField({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const date = new Date(value);
  const theme = useTheme();

  if (Platform.OS === "ios") {
    return (
      <View style={styles.row}>
        <Text style={[styles.label, { color: theme.text }]}>Date du rêve</Text>
        <DateTimePicker
          value={date}
          mode="date"
          display="compact"
          themeVariant={theme.scheme}
          maximumDate={new Date()}
          onValueChange={(_event, picked) => onChange(picked.toISOString())}
        />
      </View>
    );
  }

  // Android : comme sur le web, le libellé à gauche et un champ à bordure à droite.
  // Toucher le champ ouvre la boîte de dialogue Material 3.
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.text }]}>Date du rêve</Text>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Date du rêve : ${formatDate(value)}`}
        style={[styles.field, { borderColor: theme.border }]}
      >
        <Text style={[styles.fieldText, { color: theme.text }]}>
          {formatDate(value)}
        </Text>
        <Text style={{ fontSize: 14 }}>📅</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          value={date}
          mode="date"
          themeVariant={theme.scheme}
          maximumDate={new Date()}
          onChange={(event, picked) => {
            setOpen(false);
            if (event.type === "set" && picked) onChange(picked.toISOString());
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { fontSize: 16 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 40, // minHeight : le champ grandit si la police du téléphone est agrandie
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
  },
  fieldText: { fontSize: 14 },
});
