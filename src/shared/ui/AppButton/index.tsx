import { ActivityIndicator, Pressable, Text } from "react-native";

import { THEME } from "@/constants/theme";

import { styles } from "./styles";
import type { AppButtonProps } from "./types";

export type { AppButtonProps };

export default function AppButton({
  title,
  onPress,
  variant = "primary",
  size = "large",
  disabled = false,
  loading = false,
  icon,
  iconPosition = "left",
}: AppButtonProps) {
  const isFilled = variant === "primary" || variant === "danger";

  const textColor = isFilled
    ? "#FFFFFF"
    : disabled
      ? "#8B9995"
      : THEME.colors.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        size === "large"
          ? styles.large
          : size === "medium"
            ? styles.medium
            : styles.small,
        variant === "primary" && styles.primary,
        variant === "secondary-white" && styles.secondaryWhite,
        variant === "secondary-cream" && styles.secondaryCream,
        variant === "danger" && styles.danger,
        disabled && styles.disabled,
        pressed && !disabled && !loading && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {iconPosition === "left" && icon}
          <Text style={[styles.text, { color: textColor }]} numberOfLines={1}>
            {title}
          </Text>
          {iconPosition === "right" && icon}
        </>
      )}
    </Pressable>
  );
}
