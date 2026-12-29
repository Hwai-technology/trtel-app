import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { Server, Usb, Wifi, Wrench } from "lucide-react-native";

import { getApiBaseUrl } from "@/constants/api";
import {
  getDevModeConfig,
  isDevToolsEligible,
  subscribeDevModeConfig,
  updateDevModeConfig,
  type DevApiTarget,
  type DevModeConfig,
} from "@/core/config/devMode";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { fetchWithTimeout } from "@/services/networkErrors";

import { devModeStyles as s } from "./devModeCardStyles";

export default function DevModeCard() {
  const { t, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();
  const [config, setConfig] = useState<DevModeConfig>(() => getDevModeConfig());
  const [customDraft, setCustomDraft] = useState(config.customApiUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    return subscribeDevModeConfig(() => {
      const next = getDevModeConfig();
      setConfig(next);
      setCustomDraft(next.customApiUrl);
    });
  }, []);

  if (!isDevToolsEligible()) return null;

  let activeUrl = "";
  try {
    activeUrl = getApiBaseUrl();
  } catch {
    activeUrl = t("devMode.invalidUrl");
  }

  const selectTarget = (target: DevApiTarget) => {
    setTestResult(null);
    void updateDevModeConfig({
      apiTarget: target,
      ...(target === "custom" ? { customApiUrl: customDraft } : {}),
    });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      if (config.apiTarget === "custom") {
        await updateDevModeConfig({ customApiUrl: customDraft });
      }
      const url = getApiBaseUrl();
      const res = await fetchWithTimeout(`${url}/health?ts=${Date.now()}`, undefined, 5000);
      const data = (await res.json()) as { ok?: boolean };
      setTestResult({
        ok: Boolean(data?.ok),
        message: data?.ok ? t("devMode.connectionOk", { url }) : t("devMode.connectionFailed"),
      });
    } catch {
      setTestResult({ ok: false, message: t("devMode.connectionFailed") });
    } finally {
      setTesting(false);
    }
  };

  const targets: { id: DevApiTarget; label: string; Icon: typeof Server }[] = [
    { id: "production", label: t("devMode.targetProd"), Icon: Server },
    { id: "local_usb", label: t("devMode.targetUsb"), Icon: Usb },
    { id: "custom", label: t("devMode.targetCustom"), Icon: Wifi },
  ];

  return (
    <View style={s.section}>
      <Text style={[s.sectionTitle, { textAlign, writingDirection }]}>
        {t("devMode.sectionTitle")}
      </Text>
      <View style={s.card}>
        <View style={[s.headerRow, { flexDirection: rowDirection }]}>
          <View style={s.iconBox}>
            <Wrench size={18} color={THEME.colors.primary} />
          </View>
          <View style={[s.headerTexts, { alignItems: alignStart }]}>
            <Text style={[s.title, { textAlign, writingDirection }]}>{t("devMode.cardTitle")}</Text>
            <Text style={[s.subtitle, { textAlign, writingDirection }]}>{t("devMode.cardSubtitle")}</Text>
          </View>
        </View>

        <View style={[s.targetRow, { flexDirection: rowDirection }]}>
          {targets.map(({ id, label, Icon }) => {
            const active = config.apiTarget === id;
            return (
              <Pressable
                key={id}
                onPress={() => selectTarget(id)}
                style={[s.targetChip, { flexDirection: rowDirection }, active && s.targetChipActive]}
              >
                <Icon size={14} color={active ? "#FFFFFF" : THEME.colors.primary} />
                <Text style={[s.targetChipText, active && s.targetChipTextActive]} numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {config.apiTarget === "custom" ? (
          <TextInput
            value={customDraft}
            onChangeText={setCustomDraft}
            onBlur={() => void updateDevModeConfig({ customApiUrl: customDraft })}
            placeholder="http://192.168.1.10:4100"
            placeholderTextColor={THEME.colors.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            style={s.input}
          />
        ) : null}

        {config.apiTarget === "local_usb" ? (
          <Text style={[s.usbHint, { textAlign, writingDirection }]}>{t("devMode.usbHint")}</Text>
        ) : null}

        <View style={s.activeUrlBox}>
          <Text style={[s.activeUrlLabel, { textAlign, writingDirection }]}>{t("devMode.activeEndpoint")}</Text>
          <Text style={s.activeUrlValue} numberOfLines={1}>{activeUrl}</Text>
        </View>

        <View style={[s.switchRow, { flexDirection: rowDirection }]}>
          <View style={[s.switchLabelWrap, { alignItems: alignStart }]}>
            <Text style={[s.title, { textAlign, writingDirection }]}>{t("devMode.bypassForceUpdateTitle")}</Text>
            <Text style={[s.subtitle, { textAlign, writingDirection }]}>{t("devMode.bypassForceUpdateSub")}</Text>
          </View>
          <Switch
            value={config.bypassForceUpdate}
            onValueChange={(v) => void updateDevModeConfig({ bypassForceUpdate: v })}
            trackColor={{ false: "#D9D6CC", true: THEME.colors.primary }}
          />
        </View>

        <Pressable
          onPress={() => void handleTestConnection()}
          disabled={testing}
          style={[s.testBtn, testing && { opacity: 0.7 }]}
        >
          {testing ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={s.testBtnText}>{t("devMode.testConnection")}</Text>}
        </Pressable>

        {testResult ? (
          <Text style={[s.statusText, { textAlign, writingDirection, color: testResult.ok ? THEME.colors.primary : THEME.colors.errorText }]}>
            {testResult.message}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
