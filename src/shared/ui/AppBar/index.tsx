import type { ReactNode } from "react";
import { View, Text, Pressable } from "react-native";
import { ArrowLeft, ArrowRight } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { goBackSafely } from "@/utils/navigation";

import { styles } from "./styles";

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
  const { isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();

  const handleBack = () => {
    if (!goBackSafely() && onBack) {
      onBack();
    }
  };

  return (
    <View style={[styles.container, { flexDirection: rowDirection }]}>
      <Pressable
        onPress={handleBack}
        style={({ pressed }) => [
          styles.backButton,
          pressed && styles.backButtonPressed,
        ]}
      >
        {isRTL ? (
          <ArrowRight size={22} color={THEME.colors.text} />
        ) : (
          <ArrowLeft size={22} color={THEME.colors.text} />
        )}
      </Pressable>

      {title ? (
        <View style={[styles.titleBlock, { alignItems: alignStart }]}>
          <Text
            style={[styles.title, { textAlign, writingDirection }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { textAlign, writingDirection }]}
              numberOfLines={1}
            >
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
