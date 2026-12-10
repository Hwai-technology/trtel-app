import { View, Text, Pressable, StyleSheet } from "react-native";
import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type FilterOption = {
  label: string;
  value: string;
};

type AppFilterTabsProps = {
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
};

export default function AppFilterTabs({
  options,
  value,
  onChange,
}: AppFilterTabsProps) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isActive = value === option.value;

        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.option, isActive && styles.activeOption]}
          >
            <Text
              style={[styles.label, isActive && styles.activeLabel]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
