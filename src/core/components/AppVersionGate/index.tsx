import { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";
import { RefreshCw } from "lucide-react-native";

import { openSafeHttpsUrl } from "@/core/security/safeUrl";

import AppButton from "@/shared/ui/AppButton";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import {
  checkAppVersion,
  type VersionCheckResult,
} from "@/services/api/versionApi";

import { styles } from "./styles";

export default function AppVersionGate() {
  const { t } = useTranslation();
  const [result, setResult] = useState<VersionCheckResult | null>(null);

  useEffect(() => {
    void checkAppVersion()
      .then(setResult)
      .catch(() => {});
  }, []);

  if (!result?.requiresForceUpdate) return null;

  const storeUrl =
    Platform.OS === "ios"
      ? result.policy.updateUrlIos
      : result.policy.updateUrlAndroid;

  return (
    <View style={styles.forceOverlay}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <RefreshCw size={28} color={THEME.colors.primary} />
        </View>
        <Text style={styles.title}>{t("version.forceTitle")}</Text>
        <Text style={styles.subtitle}>
          {t("version.forceSubtitle", {
            current: result.currentVersion,
            latest: result.policy.latestVersion,
          })}
        </Text>
        <AppButton
          title={t("version.updateNow")}
          onPress={() => void openSafeHttpsUrl(storeUrl)}
        />
      </View>
    </View>
  );
}
