import type { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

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
