import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type FormFieldProps = {
  label: string;
  required?: boolean; // نجمة حمرا
  optionalLabel?: string; // شارة صغيرة عاليسار (مثل "اختياري")
  helperText?: string; // نص صغير تحت الحقل
  children: ReactNode;
};

export default function FormField({
  label,
  required,
  optionalLabel,
  helperText,
  children,
}: FormFieldProps) {
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>

        {optionalLabel ? (
          <View style={styles.optionalChip}>
            <Text style={styles.optionalText}>{optionalLabel}</Text>
          </View>
        ) : null}
      </View>

      {children}

      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 8,
  },
  labelRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  required: {
    color: "#E53935",
  },
  optionalChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
  },
  optionalText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 10,
    color: THEME.colors.textSecondary,
  },
  helper: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});