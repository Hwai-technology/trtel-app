import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type FooterNoteProps = {
  quote?: string;
  brand?: string | null;
  bordered?: boolean; // ← جديد
};

export default function FooterNote({
  quote = "«أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»",
  brand = "تطبيق ترتيل · رفيقك القرآني والروحي",
  bordered = true,
}: FooterNoteProps) {
  return (
    <View style={[styles.footer, bordered && styles.bordered]}>
      <Text style={styles.quote}>{quote}</Text>
      {brand ? <Text style={styles.brand}>{brand}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: "center",
    gap: 6,
    marginTop: 28,
  },
  bordered: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#ECE9DF",
  },
  quote: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  brand: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
});
