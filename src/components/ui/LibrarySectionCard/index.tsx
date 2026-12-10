import type { ReactNode } from "react";
import { View, Text, Pressable } from "react-native";

import { useTranslation } from "../../../context/SettingsContext";
import { styles } from "./styles";

type LibrarySectionCardProps = {
  icon: ReactNode;
  iconTint: string;
  title: string;
  badge: string;
  badgeTint: string;
  badgeColor: string;
  subtitle: string;
  footerIcon: ReactNode;
  footerText: string;
  onPress: () => void;
  actionLabel?: string;
};

export default function LibrarySectionCard({
  icon,
  iconTint,
  title,
  badge,
  badgeTint,
  badgeColor,
  subtitle,
  footerIcon,
  footerText,
  onPress,
  actionLabel,
}: LibrarySectionCardProps) {
  const { t } = useTranslation();
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.body}>
        <View style={[styles.iconBox, { backgroundColor: iconTint }]}>
          {icon}
        </View>

        <View style={styles.texts}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            <View style={[styles.badge, { backgroundColor: badgeTint }]}>
              <Text style={[styles.badgeText, { color: badgeColor }]}>
                {badge}
              </Text>
            </View>
          </View>

          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerGroup}>
          {footerIcon}
          <Text style={styles.footerText}>{footerText}</Text>
        </View>

        <Text style={styles.more}>{actionLabel ?? t("common.continue")}</Text>
      </View>
    </Pressable>
  );
}
