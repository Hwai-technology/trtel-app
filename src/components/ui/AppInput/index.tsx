import { useState } from "react";
import { View, TextInput } from "react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type AppInputProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "numeric" | "email-address" | "phone-pad";
};

export default function AppInput({
  value,
  onChangeText,
  placeholder,
  icon,
  rightIcon,
  secureTextEntry = false,
  keyboardType = "default",
}: AppInputProps) {
  const { rowDirection, textAlign, writingDirection } = useTranslation();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        { flexDirection: rowDirection },
        isFocused && styles.focused,
      ]}
    >
      {icon && <View style={styles.icon}>{icon}</View>}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={THEME.colors.textSecondary}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : undefined}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={[styles.input, { textAlign, writingDirection }]}
      />

      {rightIcon && <View style={styles.icon}>{rightIcon}</View>}
    </View>
  );
}
