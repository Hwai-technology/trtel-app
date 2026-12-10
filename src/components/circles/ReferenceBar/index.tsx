import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Check, Copy, Hash } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type ReferenceBarProps = {
  label: string;
  value: string;
};

export default function ReferenceBar({ label, value }: ReferenceBarProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <View style={styles.bar}>
      <View style={styles.info}>
        <Hash size={16} color={THEME.colors.textSecondary} />
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>

      <Pressable style={styles.copyButton} onPress={handleCopy}>
        {copied ? (
          <Check size={14} color={THEME.colors.primary} />
        ) : (
          <Copy size={14} color={THEME.colors.text} />
        )}
        <Text style={styles.copyText}>
          {copied ? t("circles.copied") : t("circles.copy")}
        </Text>
      </Pressable>
    </View>
  );
}
