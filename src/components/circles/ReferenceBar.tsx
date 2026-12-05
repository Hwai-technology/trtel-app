import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Check, Copy, Hash } from "lucide-react-native";

import { THEME } from "../../constants/theme";

type ReferenceBarProps = {
  label: string;
  value: string;
};

export default function ReferenceBar({ label, value }: ReferenceBarProps) {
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
        <Text style={styles.copyText}>{copied ? "تم النسخ" : "نسخ"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#F7F5EC",
  },
  info: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  value: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
  },
  copyButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  copyText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.text,
  },
});