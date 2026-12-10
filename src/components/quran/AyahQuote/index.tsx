import { View, Text } from "react-native";

import { useTranslation } from "../../../context/SettingsContext";

import { styles } from "./styles";

type AyahQuoteProps = {
  text: string;
  page: number;
  juz: number;
};

export default function AyahQuote({ text, page, juz }: AyahQuoteProps) {
  const { t, formatDigits } = useTranslation();
  return (
    <View style={styles.quote}>
      <Text style={styles.text} numberOfLines={1}>
        {`«${text}»`}
      </Text>

      <View style={styles.chip}>
        <Text style={styles.chipText}>
          {`${t("quran.pageLabel", { page: formatDigits(page) })} · ${t("quran.juzShort", { juz: formatDigits(juz) })}`}
        </Text>
      </View>
    </View>
  );
}
