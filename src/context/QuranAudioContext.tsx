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
import { isExpoGoRuntime } from "@/utils/runtimeEnv";
import {
  buildSurahAudioUrl,
  fetchReciters,
  verifyAudioUrlReachable,
} from "@/services/recitersApi";
import {
  buildRecitationKey,
  buildTrackKey,
  resolveAndValidateSurahAudio,
  resolveCanonicalRecitation,
  restorePersistedRecitation,
} from "@/services/recitationIdentity";
import {
  fetchQuranComChapterSegments,
  fetchSurahTimingsForMoshaf,
} from "@/services/recitationTimingApi";
import {
  fetchQuranComRecitations,
  fetchVerseAudioUrl,
  matchQuranComRecitation,
} from "@/services/verseAudioApi";
import {
  deleteLocalSurahFile,
  downloadSurahToDevice,
  isLocalAudioFileAvailable,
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
  SurahTimingData,
} from "@/interfaces/quran/audio.interface";

export type {
  ActiveRecitingAyah,
  ActiveTrack,
  DownloadedSurah,
  LastReciterChoice,
  SavedRecording,
};

const QuranAudioContext = createContext<QuranAudioContextValue | null>(null);

export const trackKey = (
  reciterId: number,
  surahId: number,
  moshafId: number,
) => buildTrackKey(reciterId, surahId, moshafId);

const getSurahDisplayName = (surahId: number) => {
  const s = SURAHS.find((item) => item.id === surahId);
  if (!s) return `سورة ${surahId}`;
  return s.name.startsWith("سورة") ? s.name : `سورة ${s.name}`;
};

export function QuranAudioProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  // Never initialize with fabricated reciters or fake moshaf IDs; load strictly from MP3Quran API v3 / verified cache
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [loadingReciters, setLoadingReciters] = useState(false);
  const [favoriteReciterIds, setFavoriteReciterIds] = usePersistedState<
    number[]
  >(STORAGE_KEYS.quran.favReciters, []);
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
  const [activeTimings, setActiveTimings] = useState<SurahTimingData | null>(
    null,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeAyah, setActiveAyah] = useState<ActiveRecitingAyah | null>(null);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);

  const playerRef = useRef<AudioPlayer | null>(null);
  const audioModeConfiguredRef = useRef(false);
  const playRequestIdRef = useRef(0);
  const activePlayerRequestIdRef = useRef(0);
  const pendingSeekSecondsRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentTrackRef = useRef<ActiveTrack | null>(null);
  const isPlayingRef = useRef(false);
  const recitersRef = useRef<Reciter[]>(reciters);
  const ayahQueueRef = useRef<{
    surahId: number;
    ayahNumber: number;
    totalAyahs: number;
    quranComRecitationId: number;
    reciterId: number;
    moshafId: number;
    reciterName: string;
    reciterImageUrl?: string;
    riwayah: string;
  } | null>(null);
  const playNextAyahRef = useRef<(() => void) | null>(null);

  currentTrackRef.current = currentTrack;
  isPlayingRef.current = isPlaying;
  recitersRef.current = reciters;

  const selectedRecitation = useMemo(
    () => restorePersistedRecitation(reciters, lastReciterChoice),
    [lastReciterChoice, reciters],
  );

  const clearError = useCallback(() => setErrorKey(null), []);

  const disposePlayer = useCallback(() => {
    try {
      playerRef.current?.clearLockScreenControls();
      playerRef.current?.pause();
      playerRef.current?.remove();
    } catch {}
    playerRef.current = null;
  }, []);

  const cancelInFlight = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const refreshReciters = useCallback(async (forceRefresh = false) => {
    setLoadingReciters(true);
    try {
      const loaded = await fetchReciters(forceRefresh);
      setReciters(loaded);
      setErrorKey(null);
    } catch (err) {
      setErrorKey(classifyErrorKey(err, "errors.recitersLoadFailed"));
    } finally {
      setLoadingReciters(false);
    }
  }, []);

  useEffect(() => {
    void refreshReciters(false);
    return () => {
      cancelInFlight();
      disposePlayer();
    };
  }, [cancelInFlight, disposePlayer, refreshReciters]);

  const ensureAudioMode = useCallback(async () => {
    if (audioModeConfiguredRef.current) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: !isExpoGoRuntime(),
        interruptionMode: "doNotMixPersistent",
      });
      audioModeConfiguredRef.current = true;
    } catch {
      // Non-fatal: continue with default audio session so playback still starts
    }
  }, []);

  /**
   * Destroys any previous AudioPlayer instance and builds a clean player bound strictly
   * to `requestId`, guaranteeing zero stale audio playback and zero stale status events.
   */
  const createIsolatedPlayer = useCallback(
    (uri: string, requestId: number) => {
      disposePlayer();
      activePlayerRequestIdRef.current = requestId;

      const player = createAudioPlayer(
        { uri },
        {
          // 120ms polling interval keeps real-time word/ayah highlighting tightly synchronized
          updateInterval: 120,
          keepAudioSessionActive: !isExpoGoRuntime(),
        },
      );

      player.addListener("playbackStatusUpdate", (status) => {
        // Ignore any late events emitted by a superseded or stopped player
        if (activePlayerRequestIdRef.current !== requestId) {
          return;
        }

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

        if (
          typeof status.currentTime === "number" &&
          Number.isFinite(status.currentTime)
        ) {
          setCurrentTime(status.currentTime);
        }
        if (
          typeof status.duration === "number" &&
          Number.isFinite(status.duration) &&
          status.duration > 0
        ) {
          setDuration(status.duration);
        }

        if (status.isLoaded && pendingSeekSecondsRef.current !== null) {
          const targetSec = pendingSeekSecondsRef.current;
          pendingSeekSecondsRef.current = null;
          void player.seekTo(targetSec).catch(() => {});
        }
        if (status.playing) {
          setIsBuffering(false);
          setIsPlaying(true);
        } else {
          setIsBuffering(Boolean(status.isBuffering));
          if (status.isLoaded) {
            setIsPlaying(false);
          }
        }
      });

      playerRef.current = player;
      return player;
    },
    [disposePlayer],
  );

  const selectRecitation = useCallback(
    (reciterId: number, moshafId: number): boolean => {
      const resolved = resolveCanonicalRecitation(
        recitersRef.current,
        reciterId,
        moshafId,
      );
      if (!resolved) {
        setErrorKey("errors.audioIdentityMismatch");
        return false;
      }
      setLastReciterChoice({
        reciterId: resolved.reciter.id,
        moshafId: resolved.moshaf.id,
        recitationKey: resolved.recitationKey,
        rewayaId: resolved.moshaf.rewayaId,
      });
      setErrorKey(null);
      return true;
    },
    [setLastReciterChoice],
  );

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
      if (!target || target.reciterId !== reciter.id) return;
      const url = buildSurahAudioUrl(reciter, surahId, target);
      if (!url) return;

      const key = buildTrackKey(reciter.id, surahId, target.id);
      setSavedRecordings((prev) =>
        prev.some((r) => r.key === key)
          ? prev.filter((r) => r.key !== key)
          : [
              {
                key,
                reciterId: reciter.id,
                moshafId: target.id,
                reciterName: reciter.name,
                reciterImageUrl: reciter.imageUrl,
                riwayah: target.name,
                style: target.style || undefined,
                surahId,
                surahName: getSurahDisplayName(surahId),
                url,
                savedAt: Date.now(),
              },
              ...prev,
            ],
      );
    },
    [setSavedRecordings],
  );

  const isSavedRecording = useCallback(
    (reciterId: number, surahId: number, moshafId: number) => {
      const key = buildTrackKey(reciterId, surahId, moshafId);
      return savedRecordings.some((r) => r.key === key);
    },
    [savedRecordings],
  );

  const isDownloaded = useCallback(
    (reciterId: number, surahId: number, moshafId: number) => {
      const key = buildTrackKey(reciterId, surahId, moshafId);
      const entry = downloads[key];
      return Boolean(
        entry &&
          entry.reciterId === reciterId &&
          entry.moshafId === moshafId &&
          entry.surahId === surahId,
      );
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
      if (!target || target.reciterId !== reciter.id) {
        setErrorKey("errors.audioIdentityMismatch");
        return;
      }
      const key = buildTrackKey(reciter.id, surahId, target.id);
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
            reciterImageUrl: reciter.imageUrl,
            riwayah: target.name,
            style: target.style || undefined,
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
    cancelInFlight();
    playRequestIdRef.current += 1;
    activePlayerRequestIdRef.current = playRequestIdRef.current;
    pendingSeekSecondsRef.current = null;
    ayahQueueRef.current = null;
    disposePlayer();
    setCurrentTrack(null);
    setActiveTimings(null);
    setActiveAyah(null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsBuffering(false);
  }, [cancelInFlight, disposePlayer]);

  const loadTimingsInBackground = useCallback(
    async (
      reciter: Reciter,
      moshaf: ReciterMoshaf,
      surahId: number,
      requestId: number,
    ) => {
      const timings = await fetchSurahTimingsForMoshaf(reciter, moshaf, surahId);
      if (requestId !== playRequestIdRef.current) return;
      if (timings) {
        setActiveTimings(timings);
      }
    },
    [],
  );

  /**
   * Core verified surah playback pipeline:
   * 1. Resolves canonical (reciter, moshaf) record from the live catalog.
   * 2. Persists user's selection immediately.
   * 3. Validates surah availability, moshaf ownership, and exact composite download key.
   * 4. Cancels obsolete async requests & disposes previous player immediately (no stale audio).
   * 5. Verifies remote MP3 availability before starting playback (never substitutes another reciter).
   * 6. Sets displayed ActiveTrack metadata atomically from the exact same verified record.
   */
  const playValidatedSurah = useCallback(
    async (
      reciter: Reciter,
      moshaf: ReciterMoshaf,
      surahId: number,
      initialSeekSeconds?: number,
    ): Promise<boolean> => {
      // Re-resolve against canonical catalog if loaded, so stale component snapshots cannot play outdated servers
      const canonical =
        resolveCanonicalRecitation(recitersRef.current, reciter.id, moshaf.id) ??
        (moshaf.reciterId === reciter.id
          ? {
              reciter,
              moshaf,
              recitationKey: buildRecitationKey(reciter.id, moshaf.id),
            }
          : null);

      if (!canonical) {
        setErrorKey("errors.audioIdentityMismatch");
        return false;
      }

      const key = buildTrackKey(
        canonical.reciter.id,
        surahId,
        canonical.moshaf.id,
      );

      // Toggle play/pause if the exact same verified track is already active (and no explicit seek requested)
      if (
        initialSeekSeconds === undefined &&
        currentTrackRef.current?.key === key &&
        playerRef.current
      ) {
        if (isPlayingRef.current) {
          playerRef.current.pause();
          setIsPlaying(false);
        } else {
          playerRef.current.play();
          setIsPlaying(true);
        }
        return true;
      }

      // Preserve user's explicit reciter + Riwayah selection
      setLastReciterChoice({
        reciterId: canonical.reciter.id,
        moshafId: canonical.moshaf.id,
        recitationKey: canonical.recitationKey,
        rewayaId: canonical.moshaf.rewayaId,
      });

      const validation = resolveAndValidateSurahAudio({
        reciter: canonical.reciter,
        moshaf: canonical.moshaf,
        surahId,
        surahName: getSurahDisplayName(surahId),
        downloads,
        isLocalFileAvailable: isLocalAudioFileAvailable,
      });

      if (!validation.ok) {
        // Reset previous source so old reciter audio never stays active under a new selection
        cancelInFlight();
        playRequestIdRef.current += 1;
        activePlayerRequestIdRef.current = playRequestIdRef.current;
        ayahQueueRef.current = null;
        disposePlayer();
        setCurrentTrack(null);
        setActiveTimings(null);
        setActiveAyah(null);
        setIsPlaying(false);
        setIsBuffering(false);
        setErrorKey(validation.errorCode);
        return false;
      }

      cancelInFlight();
      const requestId = ++playRequestIdRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      // Immediately clear previous source & metadata before async work begins
      ayahQueueRef.current = null;
      pendingSeekSecondsRef.current =
        typeof initialSeekSeconds === "number" &&
        Number.isFinite(initialSeekSeconds) &&
        initialSeekSeconds > 0
          ? initialSeekSeconds
          : null;
      disposePlayer();
      setCurrentTrack(null);
      setActiveTimings(null);
      setActiveAyah(null);
      setCurrentTime(0);
      setDuration(0);
      setErrorKey(null);
      setIsPlaying(false);
      setIsBuffering(true);

      try {
        await ensureAudioMode();
        if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
          return false;
        }

        // Verify remote stream reachability before committing playback (zero silent substitution)
        if (!validation.track.isOffline) {
          const reachable = await verifyAudioUrlReachable(
            validation.track.audioUrl,
            controller.signal,
          );
          if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
            return false;
          }
          if (!reachable) {
            setIsBuffering(false);
            setErrorKey("errors.recitationUnavailable");
            return false;
          }
        }

        const player = createIsolatedPlayer(validation.track.audioUrl, requestId);
        if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
          disposePlayer();
          return false;
        }

        // Update displayed metadata atomically from the exact validated record
        setCurrentTrack(validation.track);

        if (Platform.OS !== "web" && !isExpoGoRuntime()) {
          try {
            player.setActiveForLockScreen(true, {
              title: validation.track.surahName,
              artist: validation.track.reciterName,
              albumTitle: validation.track.riwayah || "ترتيل",
            });
          } catch {}
        }

        if (
          typeof initialSeekSeconds === "number" &&
          Number.isFinite(initialSeekSeconds) &&
          initialSeekSeconds > 0
        ) {
          try {
            setCurrentTime(initialSeekSeconds);
            await player.seekTo(initialSeekSeconds);
          } catch {}
        }

        if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
          disposePlayer();
          return false;
        }

        player.play();
        setIsPlaying(true);
        if (validation.track.isOffline) setIsBuffering(false);

        // Load exact millisecond ayah timings for this exact moshaf in parallel
        void loadTimingsInBackground(
          canonical.reciter,
          canonical.moshaf,
          surahId,
          requestId,
        );

        return true;
      } catch (err) {
        if (requestId === playRequestIdRef.current) {
          setErrorKey(classifyErrorKey(err, "errors.audioPlaybackFailed"));
          stopAudio();
        }
        return false;
      }
    },
    [
      cancelInFlight,
      createIsolatedPlayer,
      disposePlayer,
      downloads,
      ensureAudioMode,
      loadTimingsInBackground,
      setLastReciterChoice,
      stopAudio,
    ],
  );

  const playSurah = useCallback(
    async (
      reciter: Reciter,
      surahId: number,
      moshaf?: ReciterMoshaf,
    ): Promise<boolean> => {
      const target = moshaf ?? reciter.moshaf;
      if (!target) {
        setErrorKey("errors.recitationUnavailable");
        return false;
      }
      return playValidatedSurah(reciter, target, surahId);
    },
    [playValidatedSurah],
  );

  const playSurahWithSelectedRecitation = useCallback(
    async (surahId: number): Promise<boolean> => {
      const active = restorePersistedRecitation(
        recitersRef.current,
        lastReciterChoice,
      );
      if (!active) {
        setErrorKey("errors.recitationUnavailable");
        return false;
      }
      return playValidatedSurah(active.reciter, active.moshaf, surahId);
    },
    [lastReciterChoice, playValidatedSurah],
  );

  const playByKey = useCallback(
    async (
      reciterId: number,
      reciterName: string,
      surahId: number,
      fallbackUrl: string,
      moshafId: number,
      riwayah?: string,
    ): Promise<boolean> => {
      // 1. Prefer canonical catalog record (prevents stale saved URLs from playing outdated servers)
      const canonical = resolveCanonicalRecitation(
        recitersRef.current,
        reciterId,
        moshafId,
      );
      if (canonical) {
        return playValidatedSurah(canonical.reciter, canonical.moshaf, surahId);
      }

      // 2. Offline-only fallback ONLY if exact composite download exists with matching identity
      const key = buildTrackKey(reciterId, surahId, moshafId);
      const localEntry = downloads[key];
      if (
        !localEntry ||
        localEntry.reciterId !== reciterId ||
        localEntry.moshafId !== moshafId ||
        localEntry.surahId !== surahId ||
        !isLocalAudioFileAvailable(localEntry.localUri)
      ) {
        setErrorKey("errors.recitationUnavailable");
        return false;
      }

      cancelInFlight();
      const requestId = ++playRequestIdRef.current;
      ayahQueueRef.current = null;
      disposePlayer();
      setCurrentTrack(null);
      setActiveTimings(null);
      setActiveAyah(null);
      setCurrentTime(0);
      setDuration(0);
      setErrorKey(null);
      setIsBuffering(true);

      try {
        await ensureAudioMode();
        if (requestId !== playRequestIdRef.current) return false;

        const player = createIsolatedPlayer(localEntry.localUri, requestId);
        if (requestId !== playRequestIdRef.current) {
          disposePlayer();
          return false;
        }

        const offlineTrack: ActiveTrack = {
          key,
          recitationKey: buildRecitationKey(reciterId, moshafId),
          reciterId,
          moshafId,
          reciterName: localEntry.reciterName || reciterName,
          reciterImageUrl: localEntry.reciterImageUrl,
          riwayah: localEntry.riwayah || riwayah || "",
          style: localEntry.style,
          surahId,
          surahName: getSurahDisplayName(surahId),
          audioUrl: localEntry.localUri || fallbackUrl,
          format: "mp3",
          isOffline: true,
        };

        setCurrentTrack(offlineTrack);
        player.play();
        setIsPlaying(true);
        setIsBuffering(false);
        return true;
      } catch (err) {
        if (requestId === playRequestIdRef.current) {
          setErrorKey(classifyErrorKey(err, "errors.audioPlaybackFailed"));
          stopAudio();
        }
        return false;
      }
    },
    [
      cancelInFlight,
      createIsolatedPlayer,
      disposePlayer,
      downloads,
      ensureAudioMode,
      playValidatedSurah,
      stopAudio,
    ],
  );

  /**
   * Plays a specific verse using the user's selected reciter without EVER hardcoding Al-Afasy:
   * - Strategy A: If the selected reciter has an exact MP3Quran ayah_timing entry for this surah,
   *   loads that EXACT reciter's surah audio and seeks directly to `startMs / 1000` with live ayah tracking.
   * - Strategy B: Otherwise dynamically matches the selected reciter against Quran.com API v4
   *   verse-level recitations (`/resources/recitations` + `/recitations/{id}/by_ayah/{surah}:{ayah}`)
   *   and loads exact word-level timing segments.
   * - If neither exists for the selected reciter, displays a clear error without silently playing someone else!
   */
  const playVerseStep = useCallback(
    async (
      queue: NonNullable<typeof ayahQueueRef.current>,
      ayahNumber: number,
    ) => {
      cancelInFlight();
      const requestId = ++playRequestIdRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      ayahQueueRef.current = { ...queue, ayahNumber };
      setActiveAyah({ surahId: queue.surahId, ayahNumber });
      setCurrentTime(0);
      setDuration(0);
      setErrorKey(null);
      setIsBuffering(true);

      try {
        await ensureAudioMode();
        if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
          return;
        }

        const verseUrl = await fetchVerseAudioUrl(
          queue.quranComRecitationId,
          queue.surahId,
          ayahNumber,
          controller.signal,
        );
        if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
          return;
        }
        if (!verseUrl) {
          setIsBuffering(false);
          setErrorKey("errors.verseReciterUnavailable");
          return;
        }

        const player = createIsolatedPlayer(verseUrl, requestId);
        if (requestId !== playRequestIdRef.current || controller.signal.aborted) {
          disposePlayer();
          return;
        }

        const surahName = getSurahDisplayName(queue.surahId);
        setCurrentTrack({
          key: `ayah-${queue.reciterId}-${queue.moshafId}-${queue.surahId}-${ayahNumber}`,
          recitationKey: buildRecitationKey(queue.reciterId, queue.moshafId),
          reciterId: queue.reciterId,
          moshafId: queue.moshafId,
          reciterName: queue.reciterName,
          reciterImageUrl: queue.reciterImageUrl,
          riwayah: `${queue.riwayah} · الآية ${ayahNumber}`,
          surahId: queue.surahId,
          surahName,
          audioUrl: verseUrl,
          format: "mp3",
          isOffline: false,
        });

        if (Platform.OS !== "web" && !isExpoGoRuntime()) {
          try {
            player.setActiveForLockScreen(true, {
              title: `${surahName} · الآية ${ayahNumber}`,
              artist: queue.reciterName,
              albumTitle: queue.riwayah || "ترتيل",
            });
          } catch {}
        }

        player.play();
        setIsPlaying(true);

        // Fetch Quran.com word-level timing segments for this exact recitation & surah
        void fetchQuranComChapterSegments(
          queue.quranComRecitationId,
          queue.surahId,
          queue.reciterId,
          queue.moshafId,
        ).then((segments) => {
          if (requestId === playRequestIdRef.current && segments) {
            setActiveTimings(segments);
          }
        });
      } catch (err) {
        if (requestId === playRequestIdRef.current) {
          setErrorKey(classifyErrorKey(err, "errors.audioPlaybackFailed"));
          stopAudio();
        }
      }
    },
    [
      cancelInFlight,
      createIsolatedPlayer,
      disposePlayer,
      ensureAudioMode,
      stopAudio,
    ],
  );

  const playFromAyah = useCallback(
    async (
      surahId: number,
      ayahNumber: number,
      override?: { reciter: Reciter; moshaf?: ReciterMoshaf },
    ): Promise<boolean> => {
      const surahInfo = SURAHS.find((s) => s.id === surahId);
      const totalAyahs = surahInfo?.versesCount ?? ayahNumber;
      const clampedAyah = Math.min(totalAyahs, Math.max(1, ayahNumber));

      // Resolve explicit override first, then user's persisted selection, then active track; never silently switch reciters
      let activeChoice =
        override && (override.moshaf ?? override.reciter.moshaf)
          ? resolveCanonicalRecitation(
              recitersRef.current,
              override.reciter.id,
              (override.moshaf ?? override.reciter.moshaf).id,
            ) ?? {
              reciter: override.reciter,
              moshaf: override.moshaf ?? override.reciter.moshaf,
              recitationKey: buildRecitationKey(
                override.reciter.id,
                (override.moshaf ?? override.reciter.moshaf).id,
              ),
            }
          : restorePersistedRecitation(recitersRef.current, lastReciterChoice) ??
            (currentTrackRef.current
              ? resolveCanonicalRecitation(
                  recitersRef.current,
                  currentTrackRef.current.reciterId,
                  currentTrackRef.current.moshafId,
                )
              : null) ??
            (recitersRef.current[0]
              ? {
                  reciter: recitersRef.current[0],
                  moshaf: recitersRef.current[0].moshaf,
                  recitationKey: recitersRef.current[0].moshaf.recitationKey,
                }
              : null);

      if (!activeChoice || activeChoice.moshaf.reciterId !== activeChoice.reciter.id) {
        setErrorKey("errors.verseReciterUnavailable");
        return false;
      }

      if (override) {
        setLastReciterChoice({
          reciterId: activeChoice.reciter.id,
          moshafId: activeChoice.moshaf.id,
          recitationKey: activeChoice.recitationKey,
          rewayaId: activeChoice.moshaf.rewayaId,
        });
      }

      // If starting at Ayah 1, play the verified full surah directly (with real-time ayah timing)
      if (clampedAyah === 1) {
        return playValidatedSurah(activeChoice.reciter, activeChoice.moshaf, surahId);
      }

      // Strategy A: Try exact MP3Quran ayah timing for the selected reciter/moshaf & seek directly to the ayah
      const timings = await fetchSurahTimingsForMoshaf(
        activeChoice.reciter,
        activeChoice.moshaf,
        surahId,
      );
      const ayahTiming = timings?.ayahs.find(
        (a) => a.ayahNumber === clampedAyah,
      );
      if (timings && ayahTiming) {
        const started = await playValidatedSurah(
          activeChoice.reciter,
          activeChoice.moshaf,
          surahId,
          ayahTiming.startMs / 1000,
        );
        if (started) {
          setActiveTimings(timings);
          return true;
        }
      }

      // Strategy B: Dynamically match the exact selected reciter against Quran.com API v4 verse recitations
      try {
        const quranComList = await fetchQuranComRecitations();
        const matched = matchQuranComRecitation(
          quranComList,
          activeChoice.reciter,
          activeChoice.moshaf,
        );
        if (!matched) {
          setErrorKey("errors.verseReciterUnavailable");
          return false;
        }

        await playVerseStep(
          {
            surahId,
            ayahNumber: clampedAyah,
            totalAyahs,
            quranComRecitationId: matched.id,
            reciterId: activeChoice.reciter.id,
            moshafId: activeChoice.moshaf.id,
            reciterName: activeChoice.reciter.name,
            reciterImageUrl: activeChoice.reciter.imageUrl,
            riwayah: activeChoice.moshaf.name,
          },
          clampedAyah,
        );
        return true;
      } catch (err) {
        setErrorKey(classifyErrorKey(err, "errors.verseReciterUnavailable"));
        return false;
      }
    },
    [lastReciterChoice, playValidatedSurah, playVerseStep, setLastReciterChoice],
  );

  playNextAyahRef.current = () => {
    const q = ayahQueueRef.current;
    if (!q) return;
    if (q.ayahNumber < q.totalAyahs) {
      void playVerseStep(q, q.ayahNumber + 1);
    } else if (q.surahId < 114) {
      const nextSurahId = q.surahId + 1;
      const nextTotal =
        SURAHS.find((s) => s.id === nextSurahId)?.versesCount ?? 1;
      void playVerseStep(
        { ...q, surahId: nextSurahId, ayahNumber: 1, totalAyahs: nextTotal },
        1,
      );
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
      selectedRecitation,
      savedRecordings,
      downloads,
      downloadingKey,
      currentTrack,
      activeTimings,
      isPlaying,
      isBuffering,
      currentTime,
      duration,
      activeAyah,
      errorKey,
      error,
      clearError,
      refreshReciters,
      selectRecitation,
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
      playSurahWithSelectedRecitation,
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
      selectedRecitation,
      savedRecordings,
      downloads,
      downloadingKey,
      currentTrack,
      activeTimings,
      isPlaying,
      isBuffering,
      currentTime,
      duration,
      activeAyah,
      errorKey,
      error,
      clearError,
      refreshReciters,
      selectRecitation,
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
      playSurahWithSelectedRecitation,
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
