import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Shield, GraduationCap, User, Server, Usb } from "lucide-react-native";

import { getApiBaseUrl } from "@/constants/api";
import {
  getDevModeConfig,
  isDevToolsEligible,
  subscribeDevModeConfig,
  updateDevModeConfig,
  type DevApiTarget,
} from "@/core/config/devMode";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import {
  resolveQuickLoginPresets,
  type DevAccountRole,
} from "@/features/auth/constants/devQuickPresets";

import { devQuickFillStyles as styles } from "./devQuickFillBarStyles";

export type { DevAccountRole };

interface DevQuickFillBarProps {
  disabled?: boolean;
  loadingRole?: DevAccountRole | null;
  onSelect: (email: string, password: string, role: DevAccountRole) => void;
}

export default function DevQuickFillBar({
  disabled = false,
  loadingRole = null,
  onSelect,
}: DevQuickFillBarProps) {
  const { t, rowDirection, textAlign } = useTranslation();
  const [apiTarget, setApiTarget] = useState<DevApiTarget>(
    () => getDevModeConfig().apiTarget,
  );
  const presets = resolveQuickLoginPresets();

  useEffect(() => {
    return subscribeDevModeConfig(() => {
      setApiTarget(getDevModeConfig().apiTarget);
    });
  }, []);

  if (presets.length === 0 && !isDevToolsEligible()) return null;

  let activeUrl = "";
  try {
    activeUrl = getApiBaseUrl();
  } catch {
    activeUrl = "";
  }

  return (
    <View style={styles.container} collapsable={false}>
      {presets.length > 0 ? (
        <>
          <Text style={[styles.title, { textAlign }]}>
            {t("auth.devQuickFillTitle")}
          </Text>
          <View
            style={[styles.row, { flexDirection: rowDirection }]}
            collapsable={false}
          >
            {presets.map((preset) => {
              const Icon =
                preset.id === "admin"
                  ? Shield
                  : preset.id === "teacher"
                    ? GraduationCap
                    : User;
              const isBusy = loadingRole === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  disabled={disabled}
                  style={({ pressed }) => [
                    styles.chip,
                    { flexDirection: rowDirection },
                    pressed && !disabled && styles.chipPressed,
                    disabled && styles.chipDisabled,
                  ]}
                  onPress={() =>
                    onSelect(preset.email, preset.password, preset.id)
                  }
                >
                  {isBusy ? (
                    <ActivityIndicator size="small" color={THEME.colors.primary} />
                  ) : (
                    <>
                      <View style={styles.iconWrap}>
                        <Icon size={14} color={THEME.colors.primary} />
                      </View>
                      <Text
                        style={styles.chipText}
                        numberOfLines={1}
                        maxFontSizeMultiplier={1.1}
                        textBreakStrategy="simple"
                      >
                        {t(preset.labelKey)}
                      </Text>
                    </>
                  )}
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}

      {isDevToolsEligible() ? (
        <>
          <View style={[styles.row, { flexDirection: rowDirection, marginTop: 2 }]}>
            <Pressable
              disabled={disabled}
              style={[
                styles.serverChip,
                { flexDirection: rowDirection },
                apiTarget === "production" && styles.serverChipActive,
              ]}
              onPress={() => void updateDevModeConfig({ apiTarget: "production" })}
            >
              <Server
                size={13}
                color={
                  apiTarget === "production" ? "#FFFFFF" : THEME.colors.primary
                }
              />
              <Text
                style={[
                  styles.serverChipText,
                  apiTarget === "production" && styles.serverChipTextActive,
                ]}
                numberOfLines={1}
              >
                {t("devMode.targetProd")}
              </Text>
            </Pressable>
            <Pressable
              disabled={disabled}
              style={[
                styles.serverChip,
                { flexDirection: rowDirection },
                apiTarget === "local_usb" && styles.serverChipActive,
              ]}
              onPress={() => void updateDevModeConfig({ apiTarget: "local_usb" })}
            >
              <Usb
                size={13}
                color={
                  apiTarget === "local_usb" ? "#FFFFFF" : THEME.colors.primary
                }
              />
              <Text
                style={[
                  styles.serverChipText,
                  apiTarget === "local_usb" && styles.serverChipTextActive,
                ]}
                numberOfLines={1}
              >
                {t("devMode.targetUsb")}
              </Text>
            </Pressable>
          </View>
          {activeUrl ? (
            <Text style={styles.endpointHint} numberOfLines={1}>
              {activeUrl}
            </Text>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
