import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type AzkarGroupCardProps = {
  tint: string;
  chipIcon: ReactNode;
  chipLabel: string;
  chipColor: string;
  sideLabel: string;
  title: string;
  description: string;
  watermark: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

export default function AzkarGroupCard({
  tint,
  chipIcon,
  chipLabel,
  chipColor,
  sideLabel,
  title,
  description,
  watermark,
  children,
  footer,
}: AzkarGroupCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: tint }]}>
      {/* الرسمة الباهتة بالخلفية */}
      <View style={styles.watermark}>{watermark}</View>

      <View style={styles.topRow}>
        <View style={styles.chip}>
          {chipIcon}
          <Text style={[styles.chipText, { color: chipColor }]}>{chipLabel}</Text>
        </View>

        <Text style={styles.sideLabel}>{sideLabel}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>

      <View style={styles.content}>{children}</View>

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    overflow: "hidden",
  },
  watermark: {
    position: "absolute",
    top: 36,
    left: 12,
    opacity: 0.3,
  },
  topRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  chipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
  },
  sideLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  title: {
    marginTop: 14,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.text,
    textAlign: "right",
  },
  description: {
    marginTop: 8,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 24,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  content: {
    marginTop: 16,
  },
  footer: {
    marginTop: 16,
  },
});