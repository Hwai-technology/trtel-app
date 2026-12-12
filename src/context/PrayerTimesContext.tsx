import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Platform, Vibration } from "react-native";
import * as Notifications from "expo-notifications";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

import { DEFAULT_LOCATION, MUEZZINS, PRAYERS_ORDER } from "@/constants/adhan";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { useTranslation } from "@/context/SettingsContext";
import { usePersistedState } from "@/hooks/usePersistedState";
import type {
  ActivePrayerAlert,
  NotifiablePrayerId,
  PrayerPrefs,
  RamadanStatus,
} from "@/interfaces/prayer/adhan.interface";
import type {
  NextPrayerInfo,
  PrayerDayData,
  SavedLocation,
} from "@/interfaces/prayer/prayer-times.interface";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { classifyErrorKey } from "@/services/networkErrors";
import {
  fetchPrayerTimes,
  formatTime12,
  getNextPrayer,
  getRamadanStatus,
  prayerTimeToDate,
} from "@/services/prayerTimes";
import {
  detectDeviceLocation,
  resolveRegionalCalculationMethod,
  scheduleAdhanNotifications,
  sendImmediatePrayerNotification,
} from "@/services/prayerNotifications";

export type { SavedLocation };

const DEFAULT_PREFS: PrayerPrefs = {
  method: "4",
  muezzinId: "makkah",
  notifications: {
    Fajr: true,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  ramadanMode: false,
  autoPlayAdhan: true,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

type PrayerTimesContextValue = {
  location: SavedLocation;
  prayerData: PrayerDayData | null;
  nextPrayer: NextPrayerInfo | null;
  ramadanStatus: RamadanStatus | null;
  loading: boolean;
  error: string | null;
  prefs: PrayerPrefs;
  notificationsGranted: boolean;
  isPlayingAdhan: boolean;
  playingMuezzinId: string | null;
  activePrayerAlert: ActivePrayerAlert | null;
  approachingPrayer: NextPrayerInfo | null;
  refreshLocationAndTimes: () => Promise<void>;
  setCalculationMethod: (method: string) => void;
  setMuezzin: (muezzinId: string) => void;
  togglePrayerNotification: (prayerId: NotifiablePrayerId) => Promise<void>;
  toggleRamadanMode: (enabled: boolean) => void;
  playAdhan: (muezzinId?: string) => Promise<void>;
  stopAdhan: () => void;
  dismissPrayerAlert: () => void;
  dismissApproaching: () => void;
  triggerTestAdhanAlert: () => void;
};

const PrayerTimesContext = createContext<PrayerTimesContextValue | null>(null);

export function PrayerTimesProvider({ children }: { children: ReactNode }) {
  const { t, locale } = useTranslation();
  const [location, setLocation, locLoaded] = usePersistedState<SavedLocation>(
    STORAGE_KEYS.prayer.location,
    DEFAULT_LOCATION,
  );
  const [prayerData, setPrayerData, dataLoaded] =
    usePersistedState<PrayerDayData | null>(STORAGE_KEYS.prayer.data, null);
  const [prefs, setPrefs, prefsLoaded] = usePersistedState<PrayerPrefs>(
    STORAGE_KEYS.prayer.prefs,
    DEFAULT_PREFS,
  );

  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);
  const [notificationsGranted, setNotificationsGranted] = useState(false);
  const [tick, setTick] = useState(() => Date.now());
  const [isPlayingAdhan, setIsPlayingAdhan] = useState(false);
  const [playingMuezzinId, setPlayingMuezzinId] = useState<string | null>(null);
  const [activePrayerAlert, setActivePrayerAlert] =
    useState<ActivePrayerAlert | null>(null);
  const [dismissedApproachingKey, setDismissedApproachingKey] = useState<
    string | null
  >(null);

  const playerRef = useRef<AudioPlayer | null>(null);
  const didInitialFetch = useRef(false);
  const triggeredAlertsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const interval = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMix",
    }).catch(() => {});

    if (Platform.OS !== "web") {
      void Notifications.getPermissionsAsync()
        .then(async (res) => {
          if (res.status === "undetermined") {
            const asked = await Notifications.requestPermissionsAsync();
            setNotificationsGranted(asked.status === "granted");
          } else {
            setNotificationsGranted(res.status === "granted");
          }
        })
        .catch(() => {});
    }

    return () => {
      try {
        playerRef.current?.pause();
        playerRef.current?.remove();
      } catch {}
    };
  }, []);

  const loadTimesFor = useCallback(
    async (loc: SavedLocation, method: string) => {
      setLoading(true);
      setErrorKey(null);
      try {
        const fetched = await fetchPrayerTimes(loc.latitude, loc.longitude, method);
        setPrayerData(fetched);
        void scheduleAdhanNotifications(
          fetched,
          prefs.notifications,
          prefs.muezzinId,
          { ramadanMode: Boolean(prefs.ramadanMode), locale },
        );
      } catch (err) {
        setErrorKey(classifyErrorKey(err, "errors.prayerTimesFailed"));
      } finally {
        setLoading(false);
      }
    },
    [locale, prefs.muezzinId, prefs.notifications, prefs.ramadanMode, setPrayerData],
  );

  const refreshLocationAndTimes = useCallback(async () => {
    setLoading(true);
    const detected = await detectDeviceLocation(location);
    let nextMethod = prefs.method;
    if (!detected.isFallback) {
      setLocation({
        latitude: detected.latitude,
        longitude: detected.longitude,
        city: detected.city,
        country: detected.country,
        countryCode: detected.countryCode,
        isFallback: false,
      });
      if (detected.countryCode) {
        const autoMethod = resolveRegionalCalculationMethod(detected.countryCode);
        const regionChanged =
          location.isFallback ||
          !location.countryCode ||
          location.countryCode.toUpperCase() !==
            detected.countryCode.toUpperCase();
        if (regionChanged && autoMethod !== prefs.method) {
          nextMethod = autoMethod;
          setPrefs((prev) => ({ ...prev, method: autoMethod }));
        }
      }
    }
    await loadTimesFor(detected, nextMethod);
  }, [loadTimesFor, location, prefs.method, setLocation, setPrefs]);

  useEffect(() => {
    if (!locLoaded || !dataLoaded || !prefsLoaded || didInitialFetch.current) return;
    didInitialFetch.current = true;

    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    // Auto-detect real location (e.g. Spain / Europe) if still on fallback, missing countryCode, OR today's timings aren't cached
    if (
      location.isFallback ||
      !location.countryCode ||
      !prayerData ||
      prayerData.dateKey !== todayKey
    ) {
      void refreshLocationAndTimes();
    } else {
      void scheduleAdhanNotifications(
        prayerData,
        prefs.notifications,
        prefs.muezzinId,
        { ramadanMode: Boolean(prefs.ramadanMode), locale },
      );
    }
  }, [
    dataLoaded,
    locLoaded,
    locale,
    location.countryCode,
    location.isFallback,
    prayerData,
    prefs.muezzinId,
    prefs.notifications,
    prefs.ramadanMode,
    prefsLoaded,
    refreshLocationAndTimes,
  ]);

  const setCalculationMethod = useCallback(
    (method: string) => {
      setPrefs((prev) => ({ ...prev, method }));
      void loadTimesFor(location, method);
    },
    [loadTimesFor, location, setPrefs],
  );

  const setMuezzin = useCallback(
    (muezzinId: string) => {
      setPrefs((prev) => ({ ...prev, muezzinId }));
      // If a different muezzin preview was playing, stop it immediately so the old voice doesn't linger
      if (playingMuezzinId && playingMuezzinId !== muezzinId) {
        try {
          playerRef.current?.pause();
          playerRef.current?.remove();
        } catch {}
        playerRef.current = null;
        setIsPlayingAdhan(false);
        setPlayingMuezzinId(null);
      }
      if (prayerData) {
        void scheduleAdhanNotifications(prayerData, prefs.notifications, muezzinId, {
          ramadanMode: Boolean(prefs.ramadanMode),
          locale,
        });
      }
    },
    [
      locale,
      playingMuezzinId,
      prayerData,
      prefs.notifications,
      prefs.ramadanMode,
      setPrefs,
    ],
  );

  const toggleRamadanMode = useCallback(
    (enabled: boolean) => {
      setPrefs((prev) => ({ ...prev, ramadanMode: enabled }));
      if (prayerData) {
        void scheduleAdhanNotifications(
          prayerData,
          prefs.notifications,
          prefs.muezzinId,
          { ramadanMode: enabled, locale },
        );
      }
    },
    [locale, prayerData, prefs.muezzinId, prefs.notifications, setPrefs],
  );

  const togglePrayerNotification = useCallback(
    async (prayerId: NotifiablePrayerId) => {
      const nextValue = !prefs.notifications[prayerId];
      if (nextValue && Platform.OS !== "web") {
        const { status } = await Notifications.requestPermissionsAsync();
        const granted = status === "granted";
        setNotificationsGranted(granted);
        if (!granted) return;
      }

      const nextMap = { ...prefs.notifications, [prayerId]: nextValue };
      setPrefs((prev) => ({ ...prev, notifications: nextMap }));
      if (prayerData) {
        await scheduleAdhanNotifications(prayerData, nextMap, prefs.muezzinId, {
          ramadanMode: Boolean(prefs.ramadanMode),
          locale,
        });
      }
    },
    [
      locale,
      prayerData,
      prefs.muezzinId,
      prefs.notifications,
      prefs.ramadanMode,
      setPrefs,
    ],
  );

  const stopAdhan = useCallback(() => {
    try {
      playerRef.current?.pause();
      playerRef.current?.remove();
    } catch {}
    playerRef.current = null;
    setIsPlayingAdhan(false);
    setPlayingMuezzinId(null);
  }, []);

  const playAdhan = useCallback(
    async (muezzinId?: string) => {
      const targetId = muezzinId ?? prefs.muezzinId;
      const muezzin = MUEZZINS.find((m) => m.id === targetId) ?? MUEZZINS[0];
      if (isPlayingAdhan && playingMuezzinId === muezzin.id) {
        stopAdhan();
        return;
      }
      stopAdhan();
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: "doNotMix",
        });
        const player = createAudioPlayer(
          { uri: muezzin.audioUrl },
          {
            updateInterval: 500,
            keepAudioSessionActive: true,
            preferredForwardBufferDuration: 20,
          },
        );
        playerRef.current = player;
        player.addListener("playbackStatusUpdate", (s) => {
          if (s.didJustFinish) {
            setIsPlayingAdhan(false);
            setPlayingMuezzinId(null);
          }
        });
        player.play();
        setIsPlayingAdhan(true);
        setPlayingMuezzinId(muezzin.id);
      } catch (err) {
        setErrorKey(classifyErrorKey(err, "errors.adhanPlaybackFailed"));
        stopAdhan();
      }
    },
    [isPlayingAdhan, playingMuezzinId, prefs.muezzinId, stopAdhan],
  );

  const firePrayerAlert = useCallback(
    (prayerId: NotifiablePrayerId, time12: string, isTest = false) => {
      setActivePrayerAlert({ prayerId, time12, isTest });
      if (Platform.OS !== "web") {
        Vibration.vibrate([0, 450, 250, 450]);
      }
      const prayerName = t(`prayer.${prayerId.toLowerCase()}` as TranslationKey);
      const title =
        prefs.ramadanMode && prayerId === "Maghrib"
          ? t("prayer.ramadanIftarNotifTitle")
          : t("prayer.alertArrivedTitle", { name: prayerName });
      const body =
        prefs.ramadanMode && prayerId === "Maghrib"
          ? t("prayer.ramadanIftarNotifBody")
          : t("prayer.alertArrivedSub");
      void sendImmediatePrayerNotification(title, body);

      if (prefs.autoPlayAdhan !== false) {
        // Always honor the user's selected muezzin cleanly
        void playAdhan(prefs.muezzinId);
      }
    },
    [playAdhan, prefs.autoPlayAdhan, prefs.muezzinId, prefs.ramadanMode, t],
  );

  // Real-time in-app Adhan arrival watcher (runs every second)
  useEffect(() => {
    if (!prayerData) return;
    const now = new Date(tick);
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    for (const prayer of PRAYERS_ORDER) {
      if (!prayer.notifiable) continue;
      const id = prayer.id as NotifiablePrayerId;
      if (!prefs.notifications[id]) continue;

      const slotKey = `${todayKey}:${id}`;
      if (triggeredAlertsRef.current.has(slotKey)) continue;

      const target = prayerTimeToDate(prayerData.timings[id], false);
      const elapsedSec = Math.floor((now.getTime() - target.getTime()) / 1000);
      if (elapsedSec >= 0 && elapsedSec <= 60) {
        triggeredAlertsRef.current.add(slotKey);
        firePrayerAlert(id, formatTime12(prayerData.timings[id], locale), false);
        break;
      }
    }
  }, [firePrayerAlert, locale, prayerData, prefs.notifications, tick]);

  const dismissPrayerAlert = useCallback(() => {
    stopAdhan();
    setActivePrayerAlert(null);
  }, [stopAdhan]);

  const nextPrayer = useMemo(
    () =>
      prayerData ? getNextPrayer(prayerData.timings, new Date(tick), locale) : null,
    [prayerData, tick, locale],
  );

  const ramadanStatus = useMemo(
    () =>
      prayerData
        ? getRamadanStatus(prayerData.timings, new Date(tick), locale)
        : null,
    [prayerData, tick, locale],
  );

  const approachingKey =
    nextPrayer &&
    nextPrayer.id !== "Sunrise" &&
    !nextPrayer.isTomorrow &&
    nextPrayer.remainingSeconds > 0 &&
    nextPrayer.remainingSeconds <= 600
      ? `${prayerData?.dateKey ?? "today"}:${nextPrayer.id}`
      : null;

  const approachingPrayer =
    approachingKey && approachingKey !== dismissedApproachingKey
      ? nextPrayer
      : null;

  const dismissApproaching = useCallback(() => {
    if (approachingKey) {
      setDismissedApproachingKey(approachingKey);
    }
  }, [approachingKey]);

  const triggerTestAdhanAlert = useCallback(() => {
    const id: NotifiablePrayerId =
      nextPrayer && nextPrayer.id !== "Sunrise"
        ? (nextPrayer.id as NotifiablePrayerId)
        : "Dhuhr";
    const time12 = nextPrayer?.time12 ?? formatTime12("12:00", locale);
    firePrayerAlert(id, time12, true);
  }, [firePrayerAlert, locale, nextPrayer]);

  const error = errorKey ? t(errorKey) : null;

  return (
    <PrayerTimesContext.Provider
      value={{
        location,
        prayerData,
        nextPrayer,
        ramadanStatus,
        loading,
        error,
        prefs,
        notificationsGranted,
        isPlayingAdhan,
        playingMuezzinId,
        activePrayerAlert,
        approachingPrayer,
        refreshLocationAndTimes,
        setCalculationMethod,
        setMuezzin,
        togglePrayerNotification,
        toggleRamadanMode,
        playAdhan,
        stopAdhan,
        dismissPrayerAlert,
        dismissApproaching,
        triggerTestAdhanAlert,
      }}
    >
      {children}
    </PrayerTimesContext.Provider>
  );
}

export function usePrayerTimes() {
  const ctx = useContext(PrayerTimesContext);
  if (!ctx) throw new Error("usePrayerTimes must be used within PrayerTimesProvider");
  return ctx;
}
