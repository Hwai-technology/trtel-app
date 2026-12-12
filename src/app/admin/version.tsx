import { useEffect, useState } from "react";
import { Image, ScrollView, Switch, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { styles } from "@/features/admin/pages/admin/styles";
import {
  checkAppVersion,
  updateAppVersionPolicyApi,
} from "@/services/api/versionApi";
import { classifyErrorKey } from "@/services/networkErrors";
import { validateSemverString } from "@/utils/validation";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminVersionScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { token } = useAuth();
  const { t, textAlign } = useTranslation();

  const [minVersion, setMinVersion] = useState("1.0.0");
  const [latestVersion, setLatestVersion] = useState("1.0.0");
  const [forceUpdate, setForceUpdate] = useState(false);
  const [releaseNotesAr, setReleaseNotesAr] = useState("");
  const [releaseNotesEn, setReleaseNotesEn] = useState("");
  const [detectedManifestVersion, setDetectedManifestVersion] = useState<
    string | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [msgKey, setMsgKey] = useState<TranslationKey | null>(null);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    void checkAppVersion().then((res) => {
      if (res?.policy) {
        setMinVersion(res.policy.minVersion);
        setLatestVersion(res.policy.latestVersion);
        setForceUpdate(res.policy.forceUpdate);
        setReleaseNotesAr(res.policy.releaseNotesAr ?? "");
        setReleaseNotesEn(res.policy.releaseNotesEn ?? "");
        setDetectedManifestVersion(res.policy.releaseManifestVersion ?? null);
      }
    });
  }, []);

  const handleSave = async () => {
    if (!token) return;
    const minErr = validateSemverString(minVersion);
    const latestErr = validateSemverString(latestVersion);
    if (minErr || latestErr) {
      setMsgKey(minErr ?? latestErr);
      setIsError(true);
      return;
    }

    setSaving(true);
    setMsgKey(null);
    try {
      const updated = await updateAppVersionPolicyApi(token, {
        minVersion: minVersion.trim(),
        latestVersion: latestVersion.trim(),
        forceUpdate,
        releaseNotesAr: releaseNotesAr.trim(),
        releaseNotesEn: releaseNotesEn.trim(),
      });
      setDetectedManifestVersion(updated.releaseManifestVersion ?? null);
      setMsgKey("admin.versionSaved");
      setIsError(false);
    } catch (err) {
      setMsgKey(classifyErrorKey(err, "errors.serverError"));
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("admin.versionPage")}
        subtitle={t("admin.versionSub")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <View style={[styles.card, { gap: 14 }]}>
          {detectedManifestVersion ? (
            <View
              style={{
                backgroundColor: "#E5F1ED",
                borderWidth: 1,
                borderColor: "#B7D9CD",
                borderRadius: 10,
                padding: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: THEME.typography.fontFamily.bold,
                  fontSize: 12,
                  lineHeight: 20,
                  color: THEME.colors.primary,
                  textAlign,
                }}
              >
                {t("admin.detectedRelease", {
                  version: `v${detectedManifestVersion}`,
                })}
              </Text>
            </View>
          ) : null}

          <View style={{ gap: 6 }}>
            <Text style={styles.cardSub}>{t("admin.minVersion")}</Text>
            <AppInput
              value={minVersion}
              onChangeText={setMinVersion}
              placeholder="1.0.0"
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.cardSub}>{t("admin.latestVersion")}</Text>
            <AppInput
              value={latestVersion}
              onChangeText={setLatestVersion}
              placeholder="1.0.0"
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.cardSub}>{t("admin.releaseNotesAr")}</Text>
            <AppInput
              value={releaseNotesAr}
              onChangeText={setReleaseNotesAr}
              placeholder="..."
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.cardSub}>{t("admin.releaseNotesEn")}</Text>
            <AppInput
              value={releaseNotesEn}
              onChangeText={setReleaseNotesEn}
              placeholder="..."
            />
          </View>

          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={styles.cardTitle}>{t("admin.forceUpdate")}</Text>
            <Switch
              value={forceUpdate}
              onValueChange={setForceUpdate}
              trackColor={{ false: "#D9D6CC", true: THEME.colors.primary }}
            />
          </View>

          {msgKey ? (
            <Text
              style={{
                fontFamily: THEME.typography.fontFamily.medium,
                fontSize: 12,
                lineHeight: 20,
                textAlign,
                color: isError ? THEME.colors.errorText : THEME.colors.primary,
              }}
            >
              {t(msgKey)}
            </Text>
          ) : null}

          <AppButton
            title={t("admin.saveVersion")}
            onPress={() => void handleSave()}
            loading={saving}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
