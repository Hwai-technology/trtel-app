import { useState } from "react";
import { View, Text, TextInput } from "react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type AppTextAreaProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  variant?: "cream" | "white";
  minHeight?: number;
};

export default function AppTextArea({
  value,
  onChangeText,
  placeholder,
  maxLength,
  autoFocus = false,
  variant = "cream",
  minHeight = 120,
}: AppTextAreaProps) {
  const { textAlign, writingDirection, formatDigits } = useTranslation();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        variant === "white" && styles.white,
        { minHeight },
        isFocused && styles.focused,
      ]}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={THEME.colors.textSecondary}
        multiline
        maxLength={maxLength}
        autoFocus={autoFocus}
        textAlignVertical="top"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={[
          styles.input,
          {
            minHeight: Math.max(72, minHeight - 48),
            textAlign,
            writingDirection,
          },
        ]}
      />

      {maxLength !== undefined && (
        <Text style={styles.counter}>
          {formatDigits(value.length)}/{formatDigits(maxLength)}
        </Text>
      )}
    </View>
  );
}
