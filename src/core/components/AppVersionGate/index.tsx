import { useCallback, useEffect, useState } from "react";
import {
  AppState,
  BackHandler,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Download, RefreshCw, Sparkles, X } from "lucide-react-native";

import {
  hydrateDevModeConfig,
  isDevToolsEligible,
  shouldBypassForceUpdate,
  subscribeDevModeConfig,
  updateDevModeConfig,
} from "@/core/config/devMode";
import { openSafeHttpsUrl } from "@/core/security/safeUrl";
import AppButton from "@/shared/ui/AppButton";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import {
  checkAppVersion,
  type VersionCheckResult,
} from "@/services/api/versionApi";
import { subscribeServiceRecovery } from "@/services/serviceStatusBus";

import { styles } from "./styles";

const DISMISSED_VERSION_KEY = "tarteel_dismissed_update_version";
const NOTIFIED_VERSION_KEY = "tarteel_notified_update_version";

async function notifyNewVersionOnce(
  latestVersion: string,
  title: string,
  body: string,
): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    const alreadyNotified = await AsyncStorage.getItem(NOTIFIED_VERSION_KEY);
    if (alreadyNotified === latestVersion) return;

    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== "granted") return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: "default",
      },
      trigger: null,
    });
    await AsyncStorage.setItem(NOTIFIED_VERSION_KEY, latestVersion);
  } catch {
    // Never interrupt app startup on notification errors
  }
}

export default function AppVersionGate() {
  const { t, locale, rowDirection, textAlign } = useTranslation();
  const insets = useSafeAreaInsets();
  const [result, setResult] = useState<VersionCheckResult | null>(null);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const runCheck = useCallback(async () => {
    setChecking(true);
    try {
      await hydrateDevModeConfig();
      if (shouldBypassForceUpdate()) {
        setResult(null);
        return;
      }
      const [res, dismissed] = await Promise.all([
        checkAppVersion(),
        AsyncStorage.getItem(DISMISSED_VERSION_KEY).catch(() => null),
      ]);
      if (dismissed) setDismissedVersion(dismissed);
      setResult(res);
      if (res && (res.hasOptionalUpdate || res.requiresForceUpdate)) {
        void notifyNewVersionOnce(
          res.policy.latestVersion,
          t("version.notifTitle"),
          t("version.notifBody", { latest: res.policy.latestVersion }),
        );
      }
    } finally {
      setChecking(false);
    }
  }, [t]);

  useEffect(() => {
    void runCheck();

    const unsubDev = subscribeDevModeConfig(() => {
      void runCheck();
    });

    const appStateSub = AppState.addEventListener("change", (next) => {
      if (next === "active") {
        void runCheck();
      }
    });

    const unsubRecovery = subscribeServiceRecovery(() => {
      void runCheck();
    });

    const intervalId = setInterval(() => {
      if (AppState.currentState === "active") {
        void runCheck();
      }
    }, 120_000);

    return () => {
      unsubDev();
      appStateSub.remove();
      unsubRecovery();
      clearInterval(intervalId);
    };
  }, [runCheck]);

  // Block Android hardware Back button while a mandatory update is required
  useEffect(() => {
    if (!result?.requiresForceUpdate || Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, [result?.requiresForceUpdate]);

  if (!result) return null;

  const storeUrl =
    Platform.OS === "ios"
      ? result.policy.updateUrlIos
      : result.policy.updateUrlAndroid || result.policy.directApkUrl;

  const releaseNotes =
    locale === "en"
      ? result.policy.releaseNotesEn || result.policy.releaseNotesAr
      : result.policy.releaseNotesAr || result.policy.releaseNotesEn;

  // 1. Force Update Gate (blocking overlay when current < minVersion or forceUpdate is enabled)
  if (result.requiresForceUpdate) {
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

          {releaseNotes ? (
            <View style={styles.notesBox}>
              <Text style={[styles.notesHeading, { textAlign }]}>
                {t("version.whatsNew")}
              </Text>
              <Text style={[styles.notesBody, { textAlign }]}>
                {releaseNotes}
              </Text>
            </View>
          ) : null}

          <View style={styles.actionsWrap}>
            <AppButton
              title={t("version.updateNow")}
              icon={<Download size={18} color="#FFFFFF" />}
              onPress={() => void openSafeHttpsUrl(storeUrl)}
            />
            <AppButton
              title={t("version.recheck")}
              variant="secondary-white"
              size="medium"
              loading={checking}
              onPress={() => void runCheck()}
            />
            {isDevToolsEligible() ? (
              <AppButton
                title={t("devMode.continueInDevMode")}
                variant="secondary-white"
                size="medium"
                onPress={() => {
                  void updateDevModeConfig({ bypassForceUpdate: true });
                }}
              />
            ) : null}
          </View>
        </View>
      </View>
    );
  }

  // 2. Optional Update Banner (non-blocking notification card, dismissable per version)
  if (
    result.hasOptionalUpdate &&
    dismissedVersion !== result.policy.latestVersion
  ) {
    const handleDismiss = async () => {
      setDismissedVersion(result.policy.latestVersion);
      try {
        await AsyncStorage.setItem(
          DISMISSED_VERSION_KEY,
          result.policy.latestVersion,
        );
      } catch {
        // Ignore storage errors
      }
    };

    return (
      <View
        pointerEvents="box-none"
        style={[
          styles.optionalWrap,
          { paddingBottom: Math.max(insets.bottom, 14) + 74 },
        ]}
      >
        <View style={styles.optionalCard}>
          <View style={[styles.optionalHeader, { flexDirection: rowDirection }]}>
            <View
              style={[styles.optionalTitleRow, { flexDirection: rowDirection }]}
            >
              <View style={styles.optionalIconWrap}>
                <Sparkles size={16} color={THEME.colors.primary} />
              </View>
              <Text style={[styles.optionalTitle, { textAlign }]}>
                {t("version.optionalTitle")}
              </Text>
            </View>
            <Pressable
              onPress={() => void handleDismiss()}
              hitSlop={10}
              style={styles.dismissBtn}
              accessibilityLabel={t("version.later")}
            >
              <X size={16} color={THEME.colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={[styles.optionalSub, { textAlign }]}>
            {t("version.optionalBanner", {
              latest: result.policy.latestVersion,
            })}
            {result.policy.apkSizeMB ? ` · ${result.policy.apkSizeMB}` : ""}
          </Text>

          {releaseNotes ? (
            <Text style={[styles.optionalNotes, { textAlign }]} numberOfLines={3}>
              {releaseNotes}
            </Text>
          ) : null}

          <View style={[styles.optionalActions, { flexDirection: rowDirection }]}>
            <View style={{ flex: 1 }}>
              <AppButton
                title={t("version.directDownload")}
                size="medium"
                icon={<Download size={16} color="#FFFFFF" />}
                onPress={() => void openSafeHttpsUrl(storeUrl)}
              />
            </View>
            <Pressable
              onPress={() => void handleDismiss()}
              style={styles.laterBtn}
            >
              <Text style={styles.laterText}>{t("version.later")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return null;
}
