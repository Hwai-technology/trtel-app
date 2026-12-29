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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Asset } from "expo-asset";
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
import { isExpoGoRuntime } from "@/utils/runtimeEnv";
import {
  fetchPrayerTimes,
  formatTime12,
  getNextPrayer,
  getRamadanStatus,
  prayerTimeToDate,
} from "@/services/prayerTimes";
import {
  detectDeviceLocation,
  ensureNotificationChannel,
  resolveRegionalCalculationMethod,
  scheduleAdhanNotifications,
  sendImmediatePrayerNotification,
} from "@/services/prayerNotifications";

const BUNDLED_ADHAN_ASSET = require("../../assets/audio/adhan_makkah.mp3");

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
  refreshLocationAndTimes: (interactive?: boolean) => Promise<void>;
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
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didInitialFetch = useRef(false);
  const triggeredAlertsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const interval = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: !isExpoGoRuntime(),
      interruptionMode: "doNotMix",
    }).catch(() => {});

    // Hydrate today's already-triggered prayer alerts so cold-restarting never double-triggers
    void AsyncStorage.getItem(STORAGE_KEYS.prayer.triggeredAlerts)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) {
          for (const key of parsed) triggeredAlertsRef.current.add(key);
        }
      })
      .catch(() => {});

    if (Platform.OS !== "web") {
      void (async () => {
        try {
          await ensureNotificationChannel();
          const res = await Notifications.getPermissionsAsync();
          if (res.status === "granted") {
            setNotificationsGranted(true);
            return;
          }
          const alreadyPrompted = await AsyncStorage.getItem(
            STORAGE_KEYS.prayer.permissionsPrompted,
          ).catch(() => null);
          if (res.status === "undetermined" && !alreadyPrompted) {
            await AsyncStorage.setItem(
              STORAGE_KEYS.prayer.permissionsPrompted,
              "1",
            ).catch(() => {});
            const asked = await Notifications.requestPermissionsAsync();
            setNotificationsGranted(asked.status === "granted");
          } else {
            setNotificationsGranted(false);
          }
        } catch {
          // Ignore on unsupported runtimes
        }
      })();
    }

    return () => {
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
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

  const refreshLocationAndTimes = useCallback(
    async (interactive = true) => {
      setLoading(true);
      const detected = await detectDeviceLocation(location, { interactive });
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
    },
    [loadTimesFor, location, prefs.method, setLocation, setPrefs],
  );

  useEffect(() => {
    if (!locLoaded || !dataLoaded || !prefsLoaded || didInitialFetch.current) return;
    didInitialFetch.current = true;

    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    // Auto-detect location silently (interactive=false) on startup without repeating permission popups
    if (
      location.isFallback ||
      !location.countryCode ||
      !prayerData ||
      prayerData.dateKey !== todayKey
    ) {
      void refreshLocationAndTimes(false);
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
          force: true,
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
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    try {
      playerRef.current?.pause();
      playerRef.current?.remove();
    } catch {}
    playerRef.current = null;
    setIsPlayingAdhan(false);
    setPlayingMuezzinId(null);
  }, []);

  const resolveBundledAdhanSource = useCallback(async (): Promise<
    number | { uri: string }
  > => {
    try {
      const asset = Asset.fromModule(BUNDLED_ADHAN_ASSET);
      if (!asset.localUri) {
        await asset.downloadAsync();
      }
      const uri = asset.localUri ?? asset.uri;
      if (uri) return { uri };
    } catch {
      // Fall back to direct module reference
    }
    return BUNDLED_ADHAN_ASSET;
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
      setErrorKey(null);

      const triggerBundledFallback = () => {
        void resolveBundledAdhanSource().then((bundled) => {
          startPlayer(bundled, false);
        });
      };

      const startPlayer = (
        source: number | { uri: string },
        allowFallback: boolean,
      ) => {
        if (fallbackTimerRef.current) {
          clearTimeout(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        try {
          playerRef.current?.pause();
          playerRef.current?.remove();
        } catch {}

        const player = createAudioPlayer(source, {
          updateInterval: 250,
          keepAudioSessionActive: false,
        });
        playerRef.current = player;
        let didStartPlaying = false;

        if (allowFallback) {
          fallbackTimerRef.current = setTimeout(() => {
            if (!didStartPlaying && playerRef.current === player) {
              triggerBundledFallback();
            }
          }, 10_000);
        }

        player.addListener("playbackStatusUpdate", (s) => {
          if (playerRef.current !== player) return;
          if (s.error) {
            if (fallbackTimerRef.current) {
              clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            if (allowFallback) {
              triggerBundledFallback();
            } else {
              setErrorKey("errors.adhanPlaybackFailed");
              stopAdhan();
            }
            return;
          }
          if (s.playing) {
            didStartPlaying = true;
            if (fallbackTimerRef.current) {
              clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
          }
          if (s.didJustFinish) {
            if (fallbackTimerRef.current) {
              clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = null;
            }
            setIsPlayingAdhan(false);
            setPlayingMuezzinId(null);
          }
        });

        player.play();
        setIsPlayingAdhan(true);
        setPlayingMuezzinId(muezzin.id);
      };

      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: !isExpoGoRuntime(),
          interruptionMode: "doNotMix",
        });
      } catch {
        // Non-fatal: continue playback with default audio mode
      }

      try {
        if (muezzin.id === "makkah") {
          const bundled = await resolveBundledAdhanSource();
          startPlayer(bundled, false);
        } else {
          startPlayer({ uri: muezzin.audioUrl }, true);
        }
      } catch (err) {
        try {
          const bundled = await resolveBundledAdhanSource();
          startPlayer(bundled, false);
        } catch {
          setErrorKey(classifyErrorKey(err, "errors.adhanPlaybackFailed"));
          stopAdhan();
        }
      }
    },
    [
      isPlayingAdhan,
      playingMuezzinId,
      prefs.muezzinId,
      resolveBundledAdhanSource,
      stopAdhan,
    ],
  );

  const firePrayerAlert = useCallback(
    (
      prayerId: NotifiablePrayerId,
      time12: string,
      isTest = false,
      options: { sendSystemNotif?: boolean } = {},
    ) => {
      setActivePrayerAlert({ prayerId, time12, isTest });
      if (Platform.OS !== "web") {
        Vibration.vibrate([0, 450, 250, 450]);
      }

      if (options.sendSystemNotif !== false) {
        const prayerName = t(`prayer.${prayerId.toLowerCase()}` as TranslationKey);
        const title =
          prefs.ramadanMode && prayerId === "Maghrib"
            ? t("prayer.ramadanIftarNotifTitle")
            : t("prayer.alertArrivedTitle", { name: prayerName });
        const body =
          prefs.ramadanMode && prayerId === "Maghrib"
            ? t("prayer.ramadanIftarNotifBody")
            : t("prayer.alertArrivedSub");
        // In-app audio player already plays the full Adhan; avoid double-audio from system channel
        void sendImmediatePrayerNotification(title, body, {
          playBundledAdhan: false,
          prayerId,
          time12,
        });
      }

      if (prefs.autoPlayAdhan !== false) {
        void playAdhan(prefs.muezzinId);
      }
    },
    [playAdhan, prefs.autoPlayAdhan, prefs.muezzinId, prefs.ramadanMode, t],
  );

  // Listen for scheduled Adhan notifications received while app is open OR tapped from lockscreen/shade
  useEffect(() => {
    if (Platform.OS === "web") return;
    const handleAdhanPayload = (rawData: Record<string, unknown> | undefined) => {
      if (!rawData || rawData.type !== "adhan" || rawData.inAppTriggered) return;
      const prayerId = rawData.prayerId as NotifiablePrayerId | undefined;
      if (!prayerId) return;
      const time12 =
        typeof rawData.time12 === "string" && rawData.time12
          ? rawData.time12
          : formatTime12(prayerData?.timings[prayerId] ?? "12:00", locale);
      firePrayerAlert(prayerId, time12, false, { sendSystemNotif: false });
    };

    const recvSub = Notifications.addNotificationReceivedListener((notif) => {
      handleAdhanPayload(
        notif.request.content.data as Record<string, unknown> | undefined,
      );
    });
    const respSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        handleAdhanPayload(
          response.notification.request.content.data as
            | Record<string, unknown>
            | undefined,
        );
      },
    );

    return () => {
      recvSub.remove();
      respSub.remove();
    };
  }, [firePrayerAlert, locale, prayerData]);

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
        const recentKeys = Array.from(triggeredAlertsRef.current).slice(-15);
        void AsyncStorage.setItem(
          STORAGE_KEYS.prayer.triggeredAlerts,
          JSON.stringify(recentKeys),
        ).catch(() => {});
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
