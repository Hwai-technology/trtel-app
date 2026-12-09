import type { ReactNode } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { ChevronLeft } from "lucide-react-native";

import { THEME } from "../../constants/theme";

const DANGER = "#D32F2F";

type SettingsRowProps = {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  iconTone?: "green" | "red" | "plain"; // plain = أيقونة بدون مربع
  danger?: boolean; // عنوان أحمر
  chevron?: boolean; // سهم عاليسار
  trailing?: ReactNode; // أي شي عاليسار (مثل مفتاح)
  onPress?: () => void;
};

const BOX_COLORS = {
  green: "#DDEFE8",
  red: "#FDE8E8",
};

export default function SettingsRow({
  title,
  subtitle,
  icon,
  iconTone = "plain",
  danger = false,
  chevron = false,
  trailing,
  onPress,
}: SettingsRowProps) {
  return (
    <Pressable style={styles.row} onPress={onPress} disabled={!onPress}>
      {icon ? (
        iconTone === "plain" ? (
          icon
        ) : (
          <View style={[styles.iconBox, { backgroundColor: BOX_COLORS[iconTone] }]}>
            {icon}
          </View>
        )
      ) : null}

      <View style={styles.texts}>
        <Text style={[styles.title, danger && styles.danger]}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {chevron ? <ChevronLeft size={18} color={THEME.colors.textSecondary} /> : null}
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 15,
    color: THEME.colors.text,
    textAlign: "right",
  },
  danger: {
    color: DANGER,
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});