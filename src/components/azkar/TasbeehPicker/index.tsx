import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Check } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import type { TasbeehOption } from "../../../constants/tasbeeh";
import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type TasbeehPickerProps = {
  options: TasbeehOption[];
  selectedId: string;
  onSelect: (option: TasbeehOption) => void;
};

export default function TasbeehPicker({
  options,
  selectedId,
  onSelect,
}: TasbeehPickerProps) {
  const { t } = useTranslation();
  const groups = options.reduce<{ title: string; items: TasbeehOption[] }[]>(
    (acc, option) => {
      const group = acc.find((g) => g.title === option.group);
      if (group) group.items.push(option);
      else acc.push({ title: option.group, items: [option] });
      return acc;
    },
    [],
  );

  return (
    <View>
      <Text style={styles.title}>{t("tasbeeh.pickAnother")}</Text>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {groups.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text style={styles.groupTitle}>{group.title}</Text>

            {group.items.map((option) => {
              const isSelected = option.id === selectedId;

              return (
                <Pressable
                  key={option.id}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => onSelect(option)}
                >
                  <Text style={styles.text} numberOfLines={2}>
                    {option.text}
                  </Text>

                  <View style={styles.meta}>
                    <View style={styles.targetChip}>
                      <Text style={styles.targetText}>{`${option.target}×`}</Text>
                    </View>
                    {isSelected && <Check size={16} color={THEME.colors.primary} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
