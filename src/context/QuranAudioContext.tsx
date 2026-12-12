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
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";

import { SURAHS } from "@/constants/surahs";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { useTranslation } from "@/context/SettingsContext";
import { usePersistedState } from "@/hooks/usePersistedState";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { classifyErrorKey } from "@/services/networkErrors";
import {
  buildSurahAudioUrl,
  FALLBACK_RECITERS,
  fetchReciters,
} from "@/services/recitersApi";
import {
  deleteLocalSurahFile,
  downloadSurahToDevice,
  resolvePlayableUri,
} from "@/services/quranDownloads";
import type {
  ActiveRecitingAyah,
  ActiveTrack,
  DownloadedSurah,
  LastReciterChoice,
  QuranAudioContextValue,
  Reciter,
  ReciterMoshaf,
  SavedRecording,
} from "@/interfaces/quran/audio.interface";

export type {
  ActiveRecitingAyah,
  ActiveTrack,
  DownloadedSurah,
  LastReciterChoice,
  SavedRecording,
};

const AYAH_RECITER_EDITION = "ar.alafasy";
const AYAH_RECITER_NAME = "مشاري راشد العفاسي";

function getGlobalAyahNumber(surahId: number, ayahNumber: number): number {
  let offset = 0;
  for (const s of SURAHS) {
    if (s.id === surahId) break;
    offset += s.versesCount;
  }
  return offset + ayahNumber;
}

function buildAyahAudioUrl(surahId: number, ayahNumber: number): string {
  const globalNumber = getGlobalAyahNumber(surahId, ayahNumber);
  return `https://cdn.islamic.network/quran/audio/128/${AYAH_RECITER_EDITION}/${globalNumber}.mp3`;
}

const QuranAudioContext = createContext<QuranAudioContextValue | null>(null);

export const trackKey = (
  reciterId: number,
  surahId: number,
  moshafId?: number,
) =>
  moshafId ? `${reciterId}-${moshafId}-${surahId}` : `${reciterId}-${surahId}`;

const getSurahDisplayName = (surahId: number) => {
  const s = SURAHS.find((item) => item.id === surahId);
  if (!s) return `سورة ${surahId}`;
  return s.name.startsWith("سورة") ? s.name : `سورة ${s.name}`;
};

export function QuranAudioProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  const [reciters, setReciters] = useState<Reciter[]>(FALLBACK_RECITERS);
  const [loadingReciters, setLoadingReciters] = useState(false);
  const [favoriteReciterIds, setFavoriteReciterIds] = usePersistedState<
    number[]
  >(STORAGE_KEYS.quran.favReciters, [123, 102]);
  const [favoriteSurahIds, setFavoriteSurahIds] = usePersistedState<number[]>(
    STORAGE_KEYS.quran.favSurahs,
    [1, 18, 36, 67],
  );
  const [lastReciterChoice, setLastReciterChoice] =
    usePersistedState<LastReciterChoice | null>(
      STORAGE_KEYS.quran.lastReciterChoice,
      null,
    );
  const [savedRecordings, setSavedRecordings] = usePersistedState<
    SavedRecording[]
  >(STORAGE_KEYS.quran.savedRecordings, []);
  const [downloads, setDownloads] = usePersistedState<
    Record<string, DownloadedSurah>
  >(STORAGE_KEYS.quran.downloadedSurahs, {});

  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<ActiveTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeAyah, setActiveAyah] = useState<ActiveRecitingAyah | null>(null);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);

  const playerRef = useRef<AudioPlayer | null>(null);
  const audioModeConfiguredRef = useRef(false);
  const playRequestIdRef = useRef(0);
  const currentTrackRef = useRef<ActiveTrack | null>(null);
  const isPlayingRef = useRef(false);
  const ayahQueueRef = useRef<{
    surahId: number;
    ayahNumber: number;
    totalAyahs: number;
  } | null>(null);
  const playNextAyahRef = useRef<(() => void) | null>(null);

  currentTrackRef.current = currentTrack;
  isPlayingRef.current = isPlaying;

  const clearError = useCallback(() => setErrorKey(null), []);

  const refreshReciters = useCallback(async (forceRefresh = false) => {
    setLoadingReciters(true);
    try {
      setReciters(await fetchReciters(forceRefresh));
    } catch (err) {
      setErrorKey(classifyErrorKey(err, "errors.recitersLoadFailed"));
    } finally {
      setLoadingReciters(false);
    }
  }, []);

  useEffect(() => {
    void refreshReciters(false);
    return () => {
      try {
        playerRef.current?.clearLockScreenControls();
        playerRef.current?.pause();
        playerRef.current?.remove();
      } catch {}
      playerRef.current = null;
    };
  }, [refreshReciters]);

  const ensureAudioMode = useCallback(async () => {
    if (audioModeConfiguredRef.current) return;
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMixPersistent",
    });
    audioModeConfiguredRef.current = true;
  }, []);

  const getOrCreatePlayer = useCallback((uri: string) => {
    if (playerRef.current) {
      playerRef.current.pause();
      playerRef.current.replace({ uri });
      return playerRef.current;
    }

    const player = createAudioPlayer(
      { uri },
      {
        updateInterval: 250,
        keepAudioSessionActive: true,
        preferredForwardBufferDuration: 30,
      },
    );

    player.addListener("playbackStatusUpdate", (status) => {
      if (status.error) {
        const msg = String(status.error).toLowerCase();
        const isNet =
          msg.includes("network") ||
          msg.includes("source") ||
          msg.includes("connect") ||
          msg.includes("host") ||
          msg.includes("io");
        setErrorKey(
          isNet ? "errors.networkOffline" : "errors.audioPlaybackFailed",
        );
        setIsPlaying(false);
        setIsBuffering(false);
        return;
      }

      if (status.didJustFinish) {
        if (ayahQueueRef.current && playNextAyahRef.current) {
          playNextAyahRef.current();
          return;
        }
        setIsPlaying(false);
        setIsBuffering(false);
        return;
      }

      if (typeof status.currentTime === "number" && Number.isFinite(status.currentTime)) {
        setCurrentTime(status.currentTime);
      }
      if (typeof status.duration === "number" && Number.isFinite(status.duration) && status.duration > 0) {
        setDuration(status.duration);
      }

      setIsBuffering(Boolean(status.isBuffering && !status.playing));
      if (status.isLoaded) {
        setIsPlaying(Boolean(status.playing));
      }
    });

    playerRef.current = player;
    return player;
  }, []);

  const toggleFavoriteReciter = useCallback(
    (id: number) =>
      setFavoriteReciterIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev],
      ),
    [setFavoriteReciterIds],
  );

  const isFavoriteReciter = useCallback(
    (id: number) => favoriteReciterIds.includes(id),
    [favoriteReciterIds],
  );

  const toggleFavoriteSurah = useCallback(
    (surahId: number) =>
      setFavoriteSurahIds((prev) =>
        prev.includes(surahId)
          ? prev.filter((x) => x !== surahId)
          : [surahId, ...prev],
      ),
    [setFavoriteSurahIds],
  );

  const isFavoriteSurah = useCallback(
    (surahId: number) => favoriteSurahIds.includes(surahId),
    [favoriteSurahIds],
  );

  const hasAnyDownloadForSurah = useCallback(
    (surahId: number) =>
      Object.values(downloads).some((d) => d.surahId === surahId),
    [downloads],
  );

  const toggleSavedRecording = useCallback(
    (reciter: Reciter, surahId: number, moshaf?: ReciterMoshaf) => {
      const target = moshaf ?? reciter.moshaf;
      const key = trackKey(reciter.id, surahId, target.id);
      const legacyKey = trackKey(reciter.id, surahId);
      setSavedRecordings((prev) =>
        prev.some((r) => r.key === key || r.key === legacyKey)
          ? prev.filter((r) => r.key !== key && r.key !== legacyKey)
          : [
              {
                key,
                reciterId: reciter.id,
                moshafId: target.id,
                reciterName: reciter.name,
                riwayah: target.name,
                surahId,
                surahName: getSurahDisplayName(surahId),
                url: buildSurahAudioUrl(reciter, surahId, target),
                savedAt: Date.now(),
              },
              ...prev,
            ],
      );
    },
    [setSavedRecordings],
  );

  const isSavedRecording = useCallback(
    (reciterId: number, surahId: number, moshafId?: number) => {
      const key = trackKey(reciterId, surahId, moshafId);
      const legacyKey = trackKey(reciterId, surahId);
      return savedRecordings.some((r) => r.key === key || r.key === legacyKey);
    },
    [savedRecordings],
  );

  const isDownloaded = useCallback(
    (reciterId: number, surahId: number, moshafId?: number) => {
      const key = trackKey(reciterId, surahId, moshafId);
      const legacyKey = trackKey(reciterId, surahId);
      return Boolean(downloads[key] ?? downloads[legacyKey]);
    },
    [downloads],
  );

  const downloadSurah = useCallback(
    async (reciter: Reciter, surahId: number, moshaf?: ReciterMoshaf) => {
      if (Platform.OS === "web") {
        setErrorKey("errors.downloadWebOnly");
        return;
      }
      const target = moshaf ?? reciter.moshaf;
      const key = trackKey(reciter.id, surahId, target.id);
      if (downloadingKey === key) return;
      setDownloadingKey(key);
      setErrorKey(null);
      try {
        const { localUri, sizeBytes } = await downloadSurahToDevice(
          reciter,
          surahId,
          key,
          target,
        );
        setDownloads((prev) => ({
          ...prev,
          [key]: {
            key,
            reciterId: reciter.id,
            moshafId: target.id,
            reciterName: reciter.name,
            riwayah: target.name,
            surahId,
            surahName: getSurahDisplayName(surahId),
            localUri,
            sizeBytes,
            downloadedAt: Date.now(),
          },
        }));
      } catch (err) {
        setErrorKey(classifyErrorKey(err, "errors.downloadFailed"));
      } finally {
        setDownloadingKey(null);
      }
    },
    [downloadingKey, setDownloads],
  );

  const deleteDownload = useCallback(
    (key: string) => {
      deleteLocalSurahFile(downloads[key]?.localUri);
      setDownloads((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [downloads, setDownloads],
  );

  const stopAudio = useCallback(() => {
    playRequestIdRef.current += 1;
    ayahQueueRef.current = null;
    try {
      playerRef.current?.pause();
      playerRef.current?.clearLockScreenControls();
    } catch {}
    setCurrentTrack(null);
    setActiveAyah(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsBuffering(false);
  }, []);

  const playByKey = useCallback(
    async (
      reciterId: number,
      reciterName: string,
      surahId: number,
      fallbackUrl: string,
      moshafId?: number,
      riwayah?: string,
    ) => {
      const key = trackKey(reciterId, surahId, moshafId);
      const legacyKey = trackKey(reciterId, surahId);

      // Toggle play/pause if the exact same track is already loaded
      if (currentTrackRef.current?.key === key && playerRef.current) {
        if (isPlayingRef.current) {
          playerRef.current.pause();
          setIsPlaying(false);
        } else {
          playerRef.current.play();
          setIsPlaying(true);
        }
        return;
      }

      const requestId = ++playRequestIdRef.current;
      ayahQueueRef.current = null;
      setActiveAyah(null);
      setCurrentTime(0);
      setDuration(0);
      setErrorKey(null);
      setIsBuffering(true);

      const surahName = getSurahDisplayName(surahId);

      try {
        await ensureAudioMode();
        if (requestId !== playRequestIdRef.current) return;

        const localEntry = downloads[key] ?? downloads[legacyKey];
        const { uri, isOffline } = resolvePlayableUri(
          localEntry?.localUri,
          fallbackUrl,
        );

        const player = getOrCreatePlayer(uri);
        if (requestId !== playRequestIdRef.current) return;

        setCurrentTrack({
          key,
          reciterId,
          moshafId,
          reciterName,
          riwayah,
          surahId,
          surahName,
          isOffline,
        });

        if (Platform.OS !== "web") {
          try {
            player.setActiveForLockScreen(true, {
              title: surahName,
              artist: reciterName,
              albumTitle: riwayah ?? "ترتيل",
            });
          } catch {}
        }

        player.play();
        setIsPlaying(true);
        if (isOffline) setIsBuffering(false);
      } catch (err) {
        if (requestId === playRequestIdRef.current) {
          setErrorKey(classifyErrorKey(err, "errors.audioPlaybackFailed"));
          stopAudio();
        }
      }
    },
    [downloads, ensureAudioMode, getOrCreatePlayer, stopAudio],
  );

  const playSurah = useCallback(
    async (reciter: Reciter, surahId: number, moshaf?: ReciterMoshaf) => {
      const target = moshaf ?? reciter.moshaf;
      setLastReciterChoice({ reciterId: reciter.id, moshafId: target.id });
      await playByKey(
        reciter.id,
        reciter.name,
        surahId,
        buildSurahAudioUrl(reciter, surahId, target),
        target.id,
        target.name,
      );
    },
    [playByKey, setLastReciterChoice],
  );

  const playFromAyah = useCallback(
    async (surahId: number, ayahNumber: number) => {
      const surahInfo = SURAHS.find((s) => s.id === surahId);
      const totalAyahs = surahInfo?.versesCount ?? ayahNumber;
      const clampedAyah = Math.min(totalAyahs, Math.max(1, ayahNumber));

      const requestId = ++playRequestIdRef.current;
      ayahQueueRef.current = {
        surahId,
        ayahNumber: clampedAyah,
        totalAyahs,
      };
      setActiveAyah({ surahId, ayahNumber: clampedAyah });
      setCurrentTime(0);
      setDuration(0);
      setErrorKey(null);
      setIsBuffering(true);

      const surahName = getSurahDisplayName(surahId);
      const uri = buildAyahAudioUrl(surahId, clampedAyah);

      try {
        await ensureAudioMode();
        if (requestId !== playRequestIdRef.current) return;

        const player = getOrCreatePlayer(uri);
        if (requestId !== playRequestIdRef.current) return;

        setCurrentTrack({
          key: `ayah-${surahId}-${clampedAyah}`,
          reciterId: 123,
          reciterName: AYAH_RECITER_NAME,
          riwayah: `الآية ${clampedAyah}`,
          surahId,
          surahName,
          isOffline: false,
        });

        if (Platform.OS !== "web") {
          try {
            player.setActiveForLockScreen(true, {
              title: `${surahName} · الآية ${clampedAyah}`,
              artist: AYAH_RECITER_NAME,
              albumTitle: "ترتيل",
            });
          } catch {}
        }

        player.play();
        setIsPlaying(true);
      } catch (err) {
        if (requestId === playRequestIdRef.current) {
          setErrorKey(classifyErrorKey(err, "errors.audioPlaybackFailed"));
          stopAudio();
        }
      }
    },
    [ensureAudioMode, getOrCreatePlayer, stopAudio],
  );

  playNextAyahRef.current = () => {
    const q = ayahQueueRef.current;
    if (!q) return;
    if (q.ayahNumber < q.totalAyahs) {
      void playFromAyah(q.surahId, q.ayahNumber + 1);
    } else {
      ayahQueueRef.current = null;
      setActiveAyah(null);
      setIsPlaying(false);
      setIsBuffering(false);
    }
  };

  const togglePlayPause = useCallback(() => {
    if (!playerRef.current) return;
    if (isPlayingRef.current) {
      playerRef.current.pause();
      setIsPlaying(false);
    } else {
      playerRef.current.play();
      setIsPlaying(true);
    }
  }, []);

  const error = errorKey ? t(errorKey) : null;

  const contextValue = useMemo<QuranAudioContextValue>(
    () => ({
      reciters,
      loadingReciters,
      favoriteReciterIds,
      favoriteSurahIds,
      lastReciterChoice,
      savedRecordings,
      downloads,
      downloadingKey,
      currentTrack,
      isPlaying,
      isBuffering,
      currentTime,
      duration,
      activeAyah,
      errorKey,
      error,
      clearError,
      refreshReciters,
      toggleFavoriteReciter,
      isFavoriteReciter,
      toggleFavoriteSurah,
      isFavoriteSurah,
      hasAnyDownloadForSurah,
      toggleSavedRecording,
      isSavedRecording,
      downloadSurah,
      deleteDownload,
      isDownloaded,
      playSurah,
      playByKey,
      playFromAyah,
      togglePlayPause,
      stopAudio,
    }),
    [
      reciters,
      loadingReciters,
      favoriteReciterIds,
      favoriteSurahIds,
      lastReciterChoice,
      savedRecordings,
      downloads,
      downloadingKey,
      currentTrack,
      isPlaying,
      isBuffering,
      currentTime,
      duration,
      activeAyah,
      errorKey,
      error,
      clearError,
      refreshReciters,
      toggleFavoriteReciter,
      isFavoriteReciter,
      toggleFavoriteSurah,
      isFavoriteSurah,
      hasAnyDownloadForSurah,
      toggleSavedRecording,
      isSavedRecording,
      downloadSurah,
      deleteDownload,
      isDownloaded,
      playSurah,
      playByKey,
      playFromAyah,
      togglePlayPause,
      stopAudio,
    ],
  );

  return (
    <QuranAudioContext.Provider value={contextValue}>
      {children}
    </QuranAudioContext.Provider>
  );
}

export function useQuranAudio() {
  const ctx = useContext(QuranAudioContext);
  if (!ctx) {
    throw new Error("useQuranAudio must be used within QuranAudioProvider");
  }
  return ctx;
}
