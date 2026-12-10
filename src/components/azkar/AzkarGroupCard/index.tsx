import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
