import type { ReactNode } from "react";

import { View, Text, Pressable, StyleSheet } from "react-native";

import { ArrowRight } from "lucide-react-native";
import { THEME } from "../../constants/theme";
import { goBackSafely } from "../../utils/navigation";

type AppBarProps = {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  logo?: ReactNode;
  badge?: string;
};

export default function AppBar({
  title,
  subtitle,
  onBack,
  logo,
  badge,
}: AppBarProps) {
  const handleBack = () => {
    if (!goBackSafely() && onBack) {
      onBack();
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={handleBack} style={styles.backButton}>
        <ArrowRight size={22} color={THEME.colors.text} />
      </Pressable>
      {title ? (
        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}

      <View style={styles.spacer} />

      <View style={styles.logo}>{logo}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 56,
    backgroundColor: THEME.colors.background,
    paddingHorizontal: THEME.spacing.lg,
    flexDirection: "row-reverse",
    alignItems: "center",
    ...THEME.shadows.small,
  },
  badge: {
    marginRight: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
  },

  badgeText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  backButton: {
    width: 40,
    height: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    ...THEME.shadows.small,
  },

  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  // العنوان والسطر الفرعي فوق بعض
  titleBlock: {
    flexShrink: 1,
    marginRight: THEME.spacing.md,
    alignItems: "flex-end",
  },

  spacer: {
    flex: 1,
  },

  logo: {
    width: 44,
    height: 30,
    alignItems: "center",
    justifyContent: "center",

    borderWidth: 1,
    borderColor: THEME.colors.primary,

    borderTopLeftRadius: 22,
    borderBottomRightRadius: 22,

    overflow: "hidden",
    padding: 3,
  },
});
