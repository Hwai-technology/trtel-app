import { useCallback, useEffect, useState } from "react";
import { AppState, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RefreshCw, WifiOff, Wrench } from "lucide-react-native";

import { getApiBaseUrl } from "@/constants/api";
import { useTranslation } from "@/context/SettingsContext";
import {
  getServiceStatus,
  reportServiceMaintenance,
  reportServiceOffline,
  reportServiceOnline,
  subscribeServiceStatus,
  type ServiceAvailability,
} from "@/services/serviceStatusBus";

import { styles } from "./styles";

export default function ServiceStatusBanner() {
  const insets = useSafeAreaInsets();
  const { t, rowDirection, textAlign } = useTranslation();
  const [status, setStatus] = useState<ServiceAvailability>(() =>
    getServiceStatus(),
  );
  const [checking, setChecking] = useState(false);

  const probeHealth = useCallback(async () => {
    setChecking(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(`${getApiBaseUrl()}/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        reportServiceMaintenance();
      } else if (res.ok) {
        reportServiceOnline();
      }
    } catch {
      reportServiceOffline();
    } finally {
      clearTimeout(timer);
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeServiceStatus(setStatus);
    const appStateSub = AppState.addEventListener("change", (next) => {
      if (next === "active" && getServiceStatus() !== "online") {
        void probeHealth();
      }
    });
    return () => {
      unsub();
      appStateSub.remove();
    };
  }, [probeHealth]);

  // Auto-poll every 15s ONLY while degraded so normal online sessions have zero overhead
  useEffect(() => {
    if (status === "online") return;
    const interval = setInterval(() => {
      void probeHealth();
    }, 15000);
    return () => clearInterval(interval);
  }, [status, probeHealth]);

  if (status === "online") return null;

  const isMaintenance = status === "maintenance";
  const Icon = isMaintenance ? Wrench : WifiOff;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { paddingTop: Math.max(insets.top, 8) + 4 }]}
    >
      <View
        style={[
          styles.banner,
          isMaintenance ? styles.maintenanceBanner : styles.offlineBanner,
          { flexDirection: rowDirection },
        ]}
      >
        <View
          style={[
            styles.iconBox,
            isMaintenance ? styles.maintenanceIconBox : styles.offlineIconBox,
          ]}
        >
          <Icon size={18} color={isMaintenance ? "#047464" : "#9A4E12"} />
        </View>

        <View style={styles.textCol}>
          <Text
            style={[
              styles.title,
              isMaintenance ? styles.maintenanceText : styles.offlineText,
              { textAlign },
            ]}
          >
            {isMaintenance
              ? t("service.maintenanceTitle")
              : t("service.offlineTitle")}
          </Text>
          <Text style={[styles.body, { textAlign }]}>
            {isMaintenance
              ? t("service.maintenanceBody")
              : t("service.offlineBody")}
          </Text>
        </View>

        <Pressable
          onPress={() => void probeHealth()}
          disabled={checking}
          style={[
            styles.retryBtn,
            isMaintenance ? styles.maintenanceRetry : styles.offlineRetry,
          ]}
        >
          <RefreshCw
            size={13}
            color={isMaintenance ? "#035246" : "#8C3D0C"}
          />
          <Text
            style={[
              styles.retryText,
              isMaintenance ? styles.maintenanceText : styles.offlineText,
            ]}
          >
            {checking ? t("service.checking") : t("service.retry")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
