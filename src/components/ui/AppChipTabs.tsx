import { View, Text, Pressable, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

export type ChipOption = {
  label: string;
  value: string;
  count?: number;
};

type AppChipTabsProps = {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
};

export default function AppChipTabs({ options, value, onChange }: AppChipTabsProps) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isActive = option.value === value;
        const label =
          option.count !== undefined ? `${option.label} (${option.count})` : option.label;

        return (
          <Pressable
            key={option.value}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.text, isActive && styles.textActive]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
  },
  chipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  text: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  textActive: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: "#FFFFFF",
  },
});