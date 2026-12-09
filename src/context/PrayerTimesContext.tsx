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
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

import {
  DEFAULT_LOCATION,
  MUEZZINS,
  type NotifiablePrayerId,
} from "@/constants/adhan";
import { usePersistedState } from "@/hooks/usePersistedState";
import {
  fetchPrayerTimes,
  getNextPrayer,
  type NextPrayerInfo,
  type PrayerDayData,
} from "@/services/prayerTimes";
import {
  detectDeviceLocation,
  scheduleAdhanNotifications,
  type SavedLocation,
} from "@/services/prayerNotifications";

export type { SavedLocation };

type PrayerPrefs = {
  method: string;
  muezzinId: string;
  notifications: Record<NotifiablePrayerId, boolean>;
};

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
  loading: boolean;
  error: string | null;
  prefs: PrayerPrefs;
  notificationsGranted: boolean;
  isPlayingAdhan: boolean;
  playingMuezzinId: string | null;
  refreshLocationAndTimes: () => Promise<void>;
  setCalculationMethod: (method: string) => void;
  setMuezzin: (muezzinId: string) => void;
  togglePrayerNotification: (prayerId: NotifiablePrayerId) => Promise<void>;
  playAdhan: (muezzinId?: string) => Promise<void>;
  stopAdhan: () => void;
};

const PrayerTimesContext = createContext<PrayerTimesContextValue | null>(null);

export function PrayerTimesProvider({ children }: { children: ReactNode }) {
  const [location, setLocation, locLoaded] = usePersistedState<SavedLocation>(
    "tarteel:prayer-location",
    DEFAULT_LOCATION,
  );
  const [prayerData, setPrayerData, dataLoaded] =
    usePersistedState<PrayerDayData | null>("tarteel:prayer-data", null);
  const [prefs, setPrefs, prefsLoaded] = usePersistedState<PrayerPrefs>(
    "tarteel:prayer-prefs",
    DEFAULT_PREFS,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notificationsGranted, setNotificationsGranted] = useState(false);
  const [tick, setTick] = useState(() => Date.now());
  const [isPlayingAdhan, setIsPlayingAdhan] = useState(false);
  const [playingMuezzinId, setPlayingMuezzinId] = useState<string | null>(null);

  const playerRef = useRef<AudioPlayer | null>(null);
  const didInitialFetch = useRef(false);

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
        .then((res) => setNotificationsGranted(res.status === "granted"))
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
      setError(null);
      try {
        const fetched = await fetchPrayerTimes(loc.latitude, loc.longitude, method);
        setPrayerData(fetched);
        void scheduleAdhanNotifications(fetched, prefs.notifications, prefs.muezzinId);
      } catch {
        setError("تعذر تحديث أوقات الصلاة. تحقق من اتصالك بالإنترنت.");
      } finally {
        setLoading(false);
      }
    },
    [prefs.muezzinId, prefs.notifications, setPrayerData],
  );

  const refreshLocationAndTimes = useCallback(async () => {
    setLoading(true);
    const detected = await detectDeviceLocation(location);
    if (!detected.isFallback) setLocation(detected);
    await loadTimesFor(detected, prefs.method);
  }, [loadTimesFor, location, prefs.method, setLocation]);

  useEffect(() => {
    if (!locLoaded || !dataLoaded || !prefsLoaded || didInitialFetch.current) return;
    didInitialFetch.current = true;

    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (!prayerData || prayerData.dateKey !== todayKey || location.isFallback) {
      void refreshLocationAndTimes();
    }
  }, [dataLoaded, locLoaded, location.isFallback, prayerData, prefsLoaded, refreshLocationAndTimes]);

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
      if (prayerData) {
        void scheduleAdhanNotifications(prayerData, prefs.notifications, muezzinId);
      }
    },
    [prayerData, prefs.notifications, setPrefs],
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
        await scheduleAdhanNotifications(prayerData, nextMap, prefs.muezzinId);
      }
    },
    [prayerData, prefs.muezzinId, prefs.notifications, setPrefs],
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
        const player = createAudioPlayer({ uri: muezzin.audioUrl });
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
      } catch {
        setError("تعذر تشغيل صوت الأذان. تحقق من الاتصال بالإنترنت.");
        stopAdhan();
      }
    },
    [isPlayingAdhan, playingMuezzinId, prefs.muezzinId, stopAdhan],
  );

  const nextPrayer = useMemo(
    () => (prayerData ? getNextPrayer(prayerData.timings, new Date(tick)) : null),
    [prayerData, tick],
  );

  return (
    <PrayerTimesContext.Provider
      value={{
        location,
        prayerData,
        nextPrayer,
        loading,
        error,
        prefs,
        notificationsGranted,
        isPlayingAdhan,
        playingMuezzinId,
        refreshLocationAndTimes,
        setCalculationMethod,
        setMuezzin,
        togglePrayerNotification,
        playAdhan,
        stopAdhan,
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
