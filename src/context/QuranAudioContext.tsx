import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Platform } from "react-native";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";

import { SURAHS } from "@/constants/surahs";
import { usePersistedState } from "@/hooks/usePersistedState";
import {
  buildSurahAudioUrl,
  FALLBACK_RECITERS,
  fetchReciters,
  type Reciter,
} from "@/services/recitersApi";
import {
  deleteLocalSurahFile,
  downloadSurahToDevice,
  resolvePlayableUri,
} from "@/services/quranDownloads";
import type {
  ActiveTrack,
  DownloadedSurah,
  QuranAudioContextValue,
  SavedRecording,
} from "@/types/quranAudio";

export type { ActiveTrack, DownloadedSurah, SavedRecording };

const QuranAudioContext = createContext<QuranAudioContextValue | null>(null);
export const trackKey = (reciterId: number, surahId: number) =>
  `${reciterId}-${surahId}`;

const getSurahDisplayName = (surahId: number) => {
  const s = SURAHS.find((item) => item.id === surahId);
  if (!s) return `سورة ${surahId}`;
  return s.name.startsWith("سورة") ? s.name : `سورة ${s.name}`;
};

export function QuranAudioProvider({ children }: { children: ReactNode }) {
  const [reciters, setReciters] = useState<Reciter[]>(FALLBACK_RECITERS);
  const [loadingReciters, setLoadingReciters] = useState(false);
  const [favoriteReciterIds, setFavoriteReciterIds] = usePersistedState<
    number[]
  >("tarteel:fav-reciters", [123, 102]);
  const [savedRecordings, setSavedRecordings] = usePersistedState<
    SavedRecording[]
  >("tarteel:saved-recordings", []);
  const [downloads, setDownloads] = usePersistedState<
    Record<string, DownloadedSurah>
  >("tarteel:downloaded-surahs", {});

  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<ActiveTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);

  const refreshReciters = useCallback(async () => {
    setLoadingReciters(true);
    try {
      setReciters(await fetchReciters());
    } finally {
      setLoadingReciters(false);
    }
  }, []);

  useEffect(() => {
    void refreshReciters();
    return () => {
      try {
        playerRef.current?.pause();
        playerRef.current?.remove();
      } catch {}
    };
  }, [refreshReciters]);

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

  const toggleSavedRecording = useCallback(
    (reciter: Reciter, surahId: number) => {
      const key = trackKey(reciter.id, surahId);
      setSavedRecordings((prev) =>
        prev.some((r) => r.key === key)
          ? prev.filter((r) => r.key !== key)
          : [
              {
                key,
                reciterId: reciter.id,
                reciterName: reciter.name,
                riwayah: reciter.moshaf.name,
                surahId,
                surahName: getSurahDisplayName(surahId),
                url: buildSurahAudioUrl(reciter, surahId),
                savedAt: Date.now(),
              },
              ...prev,
            ],
      );
    },
    [setSavedRecordings],
  );
  const isSavedRecording = useCallback(
    (reciterId: number, surahId: number) =>
      savedRecordings.some((r) => r.key === trackKey(reciterId, surahId)),
    [savedRecordings],
  );
  const isDownloaded = useCallback(
    (reciterId: number, surahId: number) =>
      Boolean(downloads[trackKey(reciterId, surahId)]),
    [downloads],
  );

  const downloadSurah = useCallback(
    async (reciter: Reciter, surahId: number) => {
      if (Platform.OS === "web") {
        setError("التنزيل للاستماع بدون إنترنت متاح على الهاتف فقط.");
        return;
      }
      const key = trackKey(reciter.id, surahId);
      if (downloadingKey === key) return;
      setDownloadingKey(key);
      setError(null);
      try {
        const { localUri, sizeBytes } = await downloadSurahToDevice(
          reciter,
          surahId,
          key,
        );
        setDownloads((prev) => ({
          ...prev,
          [key]: {
            key,
            reciterId: reciter.id,
            reciterName: reciter.name,
            riwayah: reciter.moshaf.name,
            surahId,
            surahName: getSurahDisplayName(surahId),
            localUri,
            sizeBytes,
            downloadedAt: Date.now(),
          },
        }));
      } catch {
        setError("تعذر تنزيل السورة. تحقق من اتصال الإنترنت وحاول مجدداً.");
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
    try {
      playerRef.current?.pause();
      playerRef.current?.remove();
    } catch {}
    playerRef.current = null;
    setCurrentTrack(null);
    setIsPlaying(false);
  }, []);

  const playByKey = useCallback(
    async (
      reciterId: number,
      reciterName: string,
      surahId: number,
      fallbackUrl: string,
    ) => {
      const key = trackKey(reciterId, surahId);
      if (currentTrack?.key === key && playerRef.current) {
        if (isPlaying) {
          playerRef.current.pause();
          setIsPlaying(false);
        } else {
          playerRef.current.play();
          setIsPlaying(true);
        }
        return;
      }
      stopAudio();
      setError(null);
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: "doNotMix",
        });
        const { uri, isOffline } = resolvePlayableUri(
          downloads[key]?.localUri,
          fallbackUrl,
        );
        const player = createAudioPlayer({ uri });
        playerRef.current = player;
        player.addListener("playbackStatusUpdate", (s) => {
          if (s.didJustFinish) setIsPlaying(false);
        });
        player.play();
        setCurrentTrack({
          key,
          reciterId,
          reciterName,
          surahId,
          surahName: getSurahDisplayName(surahId),
          isOffline,
        });
        setIsPlaying(true);
      } catch {
        setError("تعذر تشغيل التلاوة. تحقق من الاتصال بالإنترنت أو جرّب سورة منزّلة.");
        stopAudio();
      }
    },
    [currentTrack?.key, downloads, isPlaying, stopAudio],
  );

  const playSurah = useCallback(
    async (reciter: Reciter, surahId: number) => {
      await playByKey(reciter.id, reciter.name, surahId, buildSurahAudioUrl(reciter, surahId));
    },
    [playByKey],
  );

  const togglePlayPause = useCallback(() => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pause();
      setIsPlaying(false);
    } else {
      playerRef.current.play();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  return (
    <QuranAudioContext.Provider
      value={{
        reciters,
        loadingReciters,
        favoriteReciterIds,
        savedRecordings,
        downloads,
        downloadingKey,
        currentTrack,
        isPlaying,
        error,
        refreshReciters,
        toggleFavoriteReciter,
        isFavoriteReciter,
        toggleSavedRecording,
        isSavedRecording,
        downloadSurah,
        deleteDownload,
        isDownloaded,
        playSurah,
        playByKey,
        togglePlayPause,
        stopAudio,
      }}
    >
      {children}
    </QuranAudioContext.Provider>
  );
}

export function useQuranAudio() {
  const ctx = useContext(QuranAudioContext);
  if (!ctx) throw new Error("useQuranAudio must be used within QuranAudioProvider");
  return ctx;
}
