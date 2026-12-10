import { View, Text } from "react-native";

import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type FooterNoteProps = {
  quote?: string;
  brand?: string | null;
  bordered?: boolean;
};

export default function FooterNote({
  quote = "«أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ»",
  brand,
  bordered = true,
}: FooterNoteProps) {
  const { t } = useTranslation();
  const resolvedBrand = brand === undefined ? t("azkar.footerBrand") : brand;

  return (
    <View style={[styles.footer, bordered && styles.bordered]}>
      <Text style={styles.quote}>{quote}</Text>
      {resolvedBrand ? <Text style={styles.brand}>{resolvedBrand}</Text> : null}
    </View>
  );
}
