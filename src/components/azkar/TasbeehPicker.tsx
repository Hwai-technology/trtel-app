import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Check } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import type { TasbeehOption } from "../../constants/tasbeeh";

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
  // نجمّع الأذكار حسب مجموعتها (مع الحفاظ على الترتيب)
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
      <Text style={styles.title}>اختيار ذكر آخر</Text>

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

const styles = StyleSheet.create({
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  scroll: {
    marginTop: 12,
    maxHeight: 380,
  },
  group: {
    gap: 8,
    marginBottom: 16,
  },
  groupTitle: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#FBF7EA",
    borderWidth: 1,
    borderColor: "transparent",
  },
  rowSelected: {
    borderColor: THEME.colors.primary,
  },
  text: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 17,
    lineHeight: 30,
    color: THEME.colors.text,
    textAlign: "right",
  },
  meta: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  targetChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#EEEBE0",
  },
  targetText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});