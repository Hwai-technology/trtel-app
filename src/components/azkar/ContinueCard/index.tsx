import { View, Text, StyleSheet } from "react-native";
import { Bookmark, ArrowLeft } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import AppButton from "../../ui/AppButton";

import { styles } from "./styles";

const BROWN = "#8A5A24";

type ContinueCardProps = {
  statusLabel: string;
  categoryTitle: string;
  positionLabel: string;
  percentLabel: string;
  remainingLabel: string;
  percent: number;
  onContinue: () => void;
};

export default function ContinueCard({
  statusLabel,
  categoryTitle,
  positionLabel,
  percentLabel,
  remainingLabel,
  percent,
  onContinue,
}: ContinueCardProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <View style={styles.dot} />
          <Text style={styles.heading}>{t("azkar.continueHeading")}</Text>
        </View>

        <View style={styles.statusChip}>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>

      <Text style={styles.category}>{categoryTitle}</Text>

      <View style={styles.positionRow}>
        <Bookmark size={14} color={THEME.colors.textSecondary} />
        <Text style={styles.positionLabel}>
          {t("azkar.currentPosition")}
          <Text style={styles.positionValue}>{positionLabel}</Text>
        </Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.percentText}>{percentLabel}</Text>
        <Text style={styles.remainingText}>{remainingLabel}</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>

      <AppButton
        title={t("home.continueReading")}
        size="medium"
        onPress={onContinue}
        icon={<ArrowLeft size={16} color="#FFFFFF" />}
      />
    </View>
  );
}
