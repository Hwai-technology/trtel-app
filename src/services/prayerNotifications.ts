import { Platform } from "react-native";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

import {
  MUEZZINS,
  PRAYERS_ORDER,
  type NotifiablePrayerId,
} from "@/constants/adhan";
import { prayerTimeToDate, type PrayerDayData } from "@/services/prayerTimes";

export const ADHAN_CHANNEL_ID = "adhan-alerts";

export type SavedLocation = {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  isFallback?: boolean;
};

export async function ensureNotificationChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(ADHAN_CHANNEL_ID, {
      name: "أوقات الصلاة والأذان",
      importance: Notifications.AndroidImportance.MAX,
      sound: "default",
      vibrationPattern: [0, 350, 250, 350],
      lightColor: "#047464",
    });
  }
}

export async function scheduleAdhanNotifications(
  data: PrayerDayData,
  enabledMap: Record<NotifiablePrayerId, boolean>,
  muezzinId: string,
) {
  if (Platform.OS === "web") return;

  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== "granted") return;

    await ensureNotificationChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const muezzin = MUEZZINS.find((m) => m.id === muezzinId) ?? MUEZZINS[0];
    const now = new Date();

    for (const prayer of PRAYERS_ORDER) {
      if (!prayer.notifiable) continue;
      const id = prayer.id as NotifiablePrayerId;
      if (!enabledMap[id]) continue;

      const time24 = data.timings[id];
      let triggerDate = prayerTimeToDate(time24, false);
      if (triggerDate.getTime() <= now.getTime() + 5000) {
        triggerDate = prayerTimeToDate(time24, true);
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `حان الآن موعد أذان ${prayer.arabicName}`,
          body: `حيّ على الصلاة · ${muezzin.name}`,
          sound: "default",
          ...(Platform.OS === "android" ? { channelId: ADHAN_CHANNEL_ID } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
    }
  } catch {
    // Ignore on unsupported platforms
  }
}

export async function detectDeviceLocation(
  fallback: SavedLocation,
): Promise<SavedLocation> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return fallback;

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    let city = fallback.city;
    let country = fallback.country;

    try {
      const [geo] = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      if (geo) {
        city = geo.city || geo.subregion || geo.region || "موقعك الحالي";
        country = geo.country || "";
      }
    } catch {
      city = "موقعك الحالي";
      country = "";
    }

    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      city,
      country,
      isFallback: false,
    };
  } catch {
    return fallback;
  }
}
