import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

import { MUEZZINS, PRAYERS_ORDER } from "@/constants/adhan";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { translate, type Locale } from "@/i18n";
import type { NotifiablePrayerId } from "@/interfaces/prayer/adhan.interface";
import type {
  PrayerDayData,
  SavedLocation,
} from "@/interfaces/prayer/prayer-times.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { formatTime12, prayerTimeToDate, shiftTime24 } from "@/services/prayerTimes";

export type { SavedLocation };

const LEGACY_ADHAN_CHANNEL_ID = "adhan-alerts";
export const ADHAN_CHANNEL_ID = "adhan-alerts-v2";
export const PRAYER_REMINDER_CHANNEL_ID = "prayer-reminders-v2";
export const BUNDLED_ADHAN_SOUND_NAME = "adhan_makkah.mp3";

let lastScheduledSignature = "";

export async function ensureNotificationChannel() {
  if (Platform.OS === "android") {
    // Delete legacy channel that was permanently cached with system default beep
    await Notifications.deleteNotificationChannelAsync(
      LEGACY_ADHAN_CHANNEL_ID,
    ).catch(() => {});

    await Notifications.setNotificationChannelAsync(ADHAN_CHANNEL_ID, {
      name: "Adhan Prayer Alerts",
      importance: Notifications.AndroidImportance.MAX,
      sound: BUNDLED_ADHAN_SOUND_NAME,
      bypassDnd: true,
      enableVibrate: true,
      vibrationPattern: [0, 400, 250, 400],
      lightColor: "#047464",
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      audioAttributes: {
        usage: Notifications.AndroidAudioUsage.ALARM,
        contentType: Notifications.AndroidAudioContentType.SONIFICATION,
        flags: { enforceAudibility: true, requestHardwareAudioVideoSynchronization: false },
      },
    });

    await Notifications.setNotificationChannelAsync(PRAYER_REMINDER_CHANNEL_ID, {
      name: "Prayer Approaching Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      enableVibrate: true,
      vibrationPattern: [0, 250, 150, 250],
      lightColor: "#047464",
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}

export async function sendImmediatePrayerNotification(
  title: string,
  body: string,
  options: {
    playBundledAdhan?: boolean;
    prayerId?: NotifiablePrayerId;
    time12?: string;
  } = {},
) {
  if (Platform.OS === "web") return;
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== "granted") return;
    await ensureNotificationChannel();
    const useAdhanChannel = Boolean(options.playBundledAdhan);
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: useAdhanChannel ? BUNDLED_ADHAN_SOUND_NAME : "default",
        data: options.prayerId
          ? {
              type: "adhan",
              prayerId: options.prayerId,
              time12: options.time12 ?? "",
              inAppTriggered: true,
            }
          : { type: "prayer_reminder" },
        ...(Platform.OS === "android"
          ? {
              channelId: useAdhanChannel
                ? ADHAN_CHANNEL_ID
                : PRAYER_REMINDER_CHANNEL_ID,
            }
          : {}),
      },
      trigger: null,
    });
  } catch {
    // Ignore on unsupported runtimes
  }
}

export async function scheduleAdhanNotifications(
  data: PrayerDayData,
  enabledMap: Record<NotifiablePrayerId, boolean>,
  muezzinId: string,
  options: { ramadanMode?: boolean; locale?: Locale; force?: boolean } = {},
) {
  if (Platform.OS === "web") return;

  try {
    // Never trigger OS permission popup from background scheduling — check status only
    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== "granted") return;

    const locale: Locale = options.locale ?? "ar";
    const signature = JSON.stringify({
      dateKey: data.dateKey,
      timings: data.timings,
      enabledMap,
      muezzinId,
      ramadanMode: Boolean(options.ramadanMode),
      locale,
    });
    if (!options.force && signature === lastScheduledSignature) {
      return;
    }

    await ensureNotificationChannel();
    await Notifications.cancelAllScheduledNotificationsAsync();

    const muezzin = MUEZZINS.find((m) => m.id === muezzinId) ?? MUEZZINS[0];
    const muezzinLabel = translate(locale, muezzin.nameKey);
    const now = new Date();

    for (const prayer of PRAYERS_ORDER) {
      if (!prayer.notifiable) continue;
      const id = prayer.id as NotifiablePrayerId;
      if (!enabledMap[id]) continue;

      const prayerName = translate(
        locale,
        `prayer.${id.toLowerCase()}` as TranslationKey,
      );
      const time24 = data.timings[id];
      const time12 = formatTime12(time24, locale);
      let triggerDate = prayerTimeToDate(time24, false);
      if (triggerDate.getTime() <= now.getTime() + 5000) {
        triggerDate = prayerTimeToDate(time24, true);
      }

      // 1) Exact Adhan time notification with bundled authentic Adhan audio
      await Notifications.scheduleNotificationAsync({
        content: {
          title:
            options.ramadanMode && id === "Maghrib"
              ? translate(locale, "prayer.ramadanIftarNotifTitle")
              : translate(locale, "prayer.alertArrivedTitle", {
                  name: prayerName,
                }),
          body:
            options.ramadanMode && id === "Maghrib"
              ? translate(locale, "prayer.ramadanIftarNotifBody")
              : `${translate(locale, "prayer.alertArrivedSub")} · ${muezzinLabel}`,
          sound: BUNDLED_ADHAN_SOUND_NAME,
          priority: Notifications.AndroidNotificationPriority.MAX,
          data: {
            type: "adhan",
            prayerId: id,
            time12,
            muezzinId,
          },
          ...(Platform.OS === "android" ? { channelId: ADHAN_CHANNEL_ID } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });

      // 2) Pre-prayer approaching reminder (10 minutes before — standard gentle chime)
      const preDate = new Date(triggerDate.getTime() - 10 * 60 * 1000);
      if (preDate.getTime() > now.getTime() + 5000) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: translate(locale, "prayer.preReminderTitle", {
              name: prayerName,
            }),
            body: translate(locale, "prayer.preReminderBody"),
            sound: "default",
            data: { type: "prayer_reminder", prayerId: id },
            ...(Platform.OS === "android"
              ? { channelId: PRAYER_REMINDER_CHANNEL_ID }
              : {}),
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: preDate,
          },
        });
      }
    }

    // 3) Ramadan Imsak alert (10 min before Fajr)
    if (options.ramadanMode) {
      const imsak24 = shiftTime24(data.timings.Fajr, -10);
      let imsakDate = prayerTimeToDate(imsak24, false);
      if (imsakDate.getTime() <= now.getTime() + 5000) {
        imsakDate = prayerTimeToDate(imsak24, true);
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title: translate(locale, "prayer.ramadanImsakNotifTitle"),
          body: translate(locale, "prayer.ramadanImsakNotifBody"),
          sound: "default",
          data: { type: "prayer_reminder", prayerId: "Fajr" },
          ...(Platform.OS === "android"
            ? { channelId: PRAYER_REMINDER_CHANNEL_ID }
            : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: imsakDate,
        },
      });
    }

    lastScheduledSignature = signature;
  } catch {
    // Ignore on unsupported platforms
  }
}

const GULF_COUNTRIES = new Set(["SA", "AE", "QA", "KW", "BH", "OM", "YE"]);
const EGYPT_LEVANT_COUNTRIES = new Set(["EG", "LY", "SD", "SY", "JO", "PS", "LB", "IQ"]);
const NORTH_AMERICA = new Set(["US", "CA"]);
const SOUTH_ASIA = new Set(["PK", "IN", "BD", "AF"]);

/**
 * Automatically selects the standard prayer calculation method for the user's country
 * (e.g. Muslim World League "3" for Spain & Europe, Umm Al-Qura "4" for Gulf, Diyanet "13" for Turkey).
 */
export function resolveRegionalCalculationMethod(countryCode?: string): string {
  const code = String(countryCode || "").toUpperCase();
  if (!code) return "3";
  if (GULF_COUNTRIES.has(code)) return "4";
  if (code === "TR") return "13";
  if (EGYPT_LEVANT_COUNTRIES.has(code)) return "5";
  if (NORTH_AMERICA.has(code)) return "2";
  if (SOUTH_ASIA.has(code)) return "1";
  // Default for Spain, Europe, and global regions: Muslim World League
  return "3";
}

export interface DetectedLocationResult extends SavedLocation {
  countryCode?: string;
}

async function detectLocationByIp(): Promise<DetectedLocationResult | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch("https://ipwho.is/", { signal: controller.signal });
      if (!res.ok) return null;
      const json = (await res.json()) as {
        success?: boolean;
        latitude?: number;
        longitude?: number;
        city?: string;
        country?: string;
        country_code?: string;
      };
      if (
        !json?.success ||
        typeof json.latitude !== "number" ||
        typeof json.longitude !== "number"
      ) {
        return null;
      }
      return {
        latitude: json.latitude,
        longitude: json.longitude,
        city: json.city || json.country || "Current Location",
        country: json.country || "",
        countryCode: json.country_code,
        isFallback: false,
      };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

export async function detectDeviceLocation(
  fallback: SavedLocation,
  options: { interactive?: boolean } = {},
): Promise<DetectedLocationResult> {
  try {
    let perm = await Location.getForegroundPermissionsAsync();
    if (perm.status !== "granted") {
      const alreadyPrompted = await AsyncStorage.getItem(
        STORAGE_KEYS.prayer.permissionsPrompted,
      ).catch(() => null);
      if (options.interactive || !alreadyPrompted) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.prayer.permissionsPrompted,
          "1",
        ).catch(() => {});
        perm = await Location.requestForegroundPermissionsAsync();
      }
    }
    if (perm.status === "granted") {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      let city = fallback.city;
      let country = fallback.country;
      let countryCode: string | undefined;

      try {
        const [geo] = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        if (geo) {
          city = geo.city || geo.subregion || geo.region || "Current Location";
          country = geo.country || "";
          countryCode = geo.isoCountryCode ?? undefined;
        }
      } catch {
        city = "Current Location";
        country = "";
      }

      return {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        city,
        country,
        countryCode,
        isFallback: false,
      };
    }
  } catch {
    // Fall through to IP-based geolocation
  }

  // Automatic IP geolocation fallback (works in Spain/Europe/anywhere even if GPS is unavailable)
  const ipLoc = await detectLocationByIp();
  if (ipLoc) return ipLoc;

  return fallback;
}
