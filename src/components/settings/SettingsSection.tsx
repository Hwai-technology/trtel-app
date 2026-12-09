import { Children, Fragment, type ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type SettingsSectionProps = {
  title: string;
  children: ReactNode;
  divided?: boolean; // خط فاصل تلقائي بين الأسطر
};

export default function SettingsSection({
  title,
  children,
  divided = true,
}: SettingsSectionProps) {
  const items = Children.toArray(children);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.card}>
        {divided
          ? items.map((child, index) => (
              <Fragment key={index}>
                {index > 0 && <View style={styles.divider} />}
                {child}
              </Fragment>
            ))
          : children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  card: {
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
    backgroundColor: "#EFECE3",
  },
});