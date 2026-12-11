// src/components/SelectField.tsx
// Liste déroulante (choix unique) — version iOS et web : le Picker universel d'Expo UI.
// Sur Android, Metro utilise SelectField.android.tsx à la place.

import { Host, Picker } from "@expo/ui";

import { useTheme } from "@/hooks/use-theme";

export type SelectFieldProps<T extends string> = {
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

export function SelectField<T extends string>({
  options,
  labels,
  value,
  onChange,
  accessibilityLabel,
}: SelectFieldProps<T>) {
  const theme = useTheme();
  return (
    <Host matchContents colorScheme={theme.scheme}>
      <Picker
        selectedValue={value}
        onValueChange={onChange}
        accessibilityLabel={accessibilityLabel}
      >
        {options.map((option) => (
          <Picker.Item key={option} label={labels[option]} value={option} />
        ))}
      </Picker>
    </Host>
  );
}
