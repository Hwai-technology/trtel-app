import type {
  ActiveRecitingAyah,
  ActiveTrack,
  AyahTimingEntry,
  DownloadedSurah,
  LastReciterChoice,
  Mp3QuranReciterDto,
  Reciter,
  ReciterMoshaf,
  ResolvedRecitationSelection,
  SurahTimingData,
} from "../interfaces/quran/audio.interface";

export type AudioValidationErrorCode =
  | "errors.recitationUnavailable"
  | "errors.audioIdentityMismatch"
  | "errors.audioPlaybackFailed";

export interface ResolvedSurahAudioSuccess {
  ok: true;
  track: ActiveTrack;
}

export interface ResolvedSurahAudioFailure {
  ok: false;
  errorCode: AudioValidationErrorCode;
  reason: string;
}

export type ResolvedSurahAudioResult =
  | ResolvedSurahAudioSuccess
  | ResolvedSurahAudioFailure;

/**
 * Stable composite recitation identity key combining reciterId and moshafId.
 * Never relies on reciter name alone.
 */
export function buildRecitationKey(reciterId: number, moshafId: number): string {
  return `${reciterId}:${moshafId}`;
}

/**
 * Stable composite track key uniquely identifying a specific surah recording
 * for a specific reciter and specific Mushaf/Riwayah.
 */
export function buildTrackKey(
  reciterId: number,
  surahId: number,
  moshafId: number,
): string {
  return `${reciterId}-${moshafId}-${surahId}`;
}

/**
 * Splits an MP3Quran moshaf label (e.g. "حفص عن عاصم - المصحف المجود")
 * into structured Riwayah + Style components without inventing values.
 */
export function parseRiwayahAndStyle(rawName: string): {
  riwayah: string;
  style: string;
} {
  const cleaned = rawName.trim();
  const sepIdx = cleaned.indexOf("-");
  if (sepIdx === -1) {
    return { riwayah: cleaned, style: "" };
  }
  const riwayah = cleaned.slice(0, sepIdx).trim();
  const style = cleaned.slice(sepIdx + 1).trim();
  return { riwayah: riwayah || cleaned, style };
}

/**
 * Validates and normalizes an HTTPS audio base server URL returned by MP3Quran API v3.
 * Returns null if the server URL is malformed or non-HTTPS.
 */
export function normalizeAudioServerUrl(rawServer: string): string | null {
  const trimmed = rawServer.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    const normalizedPath = parsed.pathname.endsWith("/")
      ? parsed.pathname
      : `${parsed.pathname}/`;
    return `${parsed.origin}${normalizedPath}`;
  } catch {
    return null;
  }
}

/**
 * Normalizes raw MP3Quran API v3 reciter DTOs into strict canonical internal records.
 * Rejects incomplete or ambiguous entries instead of fabricating IDs or conflating reciterId with moshafId.
 */
export function normalizeMp3QuranReciters(rawDtos: Mp3QuranReciterDto[]): Reciter[] {
  const parsed: Reciter[] = [];
  const seenReciterIds = new Set<number>();

  for (const dto of rawDtos) {
    const reciterId = Number(dto?.id);
    const name = String(dto?.name ?? "").trim();
    if (!Number.isInteger(reciterId) || reciterId <= 0 || !name) continue;
    if (seenReciterIds.has(reciterId)) continue;

    const rawMoshafs = Array.isArray(dto.moshaf) ? dto.moshaf : [];
    const validMoshafs: ReciterMoshaf[] = [];
    const seenMoshafIds = new Set<number>();

    for (const m of rawMoshafs) {
      const moshafId = Number(m?.id);
      const server = normalizeAudioServerUrl(String(m?.server ?? ""));
      const moshafName = String(m?.name ?? "").trim();
      if (
        !Number.isInteger(moshafId) ||
        moshafId <= 0 ||
        !server ||
        !moshafName ||
        seenMoshafIds.has(moshafId)
      ) {
        continue;
      }

      const surahList = Array.from(
        new Set(
          String(m?.surah_list ?? "")
            .split(",")
            .map((part) => Number(part.trim()))
            .filter((n) => Number.isInteger(n) && n >= 1 && n <= 114),
        ),
      ).sort((a, b) => a - b);

      if (surahList.length === 0) continue;

      const rewayaIdNum = Number(m?.rewaya_id);
      const moshafTypeNum = Number(m?.moshaf_type);
      const { riwayah, style } = parseRiwayahAndStyle(moshafName);

      seenMoshafIds.add(moshafId);
      validMoshafs.push({
        id: moshafId,
        reciterId,
        name: moshafName,
        riwayah,
        style,
        rewayaId:
          Number.isInteger(rewayaIdNum) && rewayaIdNum > 0
            ? rewayaIdNum
            : undefined,
        moshafType:
          Number.isInteger(moshafTypeNum) && moshafTypeNum > 0
            ? moshafTypeNum
            : undefined,
        server,
        surahTotal: surahList.length,
        surahList,
        format: "mp3",
        recitationKey: buildRecitationKey(reciterId, moshafId),
      });
    }

    if (validMoshafs.length === 0) continue;

    validMoshafs.sort((a, b) => {
      if (b.surahTotal !== a.surahTotal) {
        return b.surahTotal - a.surahTotal;
      }
      const aHafs = a.name.includes("حفص") && a.name.includes("مرتل") ? 1 : 0;
      const bHafs = b.name.includes("حفص") && b.name.includes("مرتل") ? 1 : 0;
      return bHafs - aHafs;
    });

    const imageUrlRaw = String(dto?.image ?? "").trim();
    const imageUrl =
      imageUrlRaw && /^https:\/\//i.test(imageUrlRaw) ? imageUrlRaw : undefined;

    seenReciterIds.add(reciterId);
    parsed.push({
      id: reciterId,
      name,
      letter: String(dto?.letter ?? "").trim() || name.charAt(0),
      ...(imageUrl ? { imageUrl } : {}),
      moshaf: validMoshafs[0],
      moshafs: validMoshafs,
    });
  }

  parsed.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  return parsed;
}

/**
 * Exact lookup of a canonical (reciter, moshaf) pair from the catalog.
 * NEVER silently substitutes another reciter or another Riwayah when IDs do not match.
 */
export function resolveCanonicalRecitation(
  catalog: Reciter[],
  reciterId: number,
  moshafId: number,
): ResolvedRecitationSelection | null {
  if (
    !Number.isInteger(reciterId) ||
    reciterId <= 0 ||
    !Number.isInteger(moshafId) ||
    moshafId <= 0
  ) {
    return null;
  }

  const reciter = catalog.find((r) => r.id === reciterId);
  if (!reciter) return null;

  const moshaf = reciter.moshafs.find(
    (m) => m.id === moshafId && m.reciterId === reciter.id,
  );
  if (!moshaf) return null;

  return {
    reciter,
    moshaf,
    recitationKey: buildRecitationKey(reciter.id, moshaf.id),
  };
}

/**
 * Restores a persisted recitation choice strictly against the loaded catalog.
 * Returns null if the persisted selection is missing, corrupted, or no longer matches an exact record.
 */
export function restorePersistedRecitation(
  catalog: Reciter[],
  persisted: LastReciterChoice | null | undefined,
): ResolvedRecitationSelection | null {
  if (!persisted) return null;
  const resolved = resolveCanonicalRecitation(
    catalog,
    persisted.reciterId,
    persisted.moshafId,
  );
  if (!resolved) return null;
  if (
    persisted.rewayaId !== undefined &&
    resolved.moshaf.rewayaId !== undefined &&
    persisted.rewayaId !== resolved.moshaf.rewayaId
  ) {
    return null;
  }
  return resolved;
}

/**
 * Builds and validates the official MP3Quran audio URL for a surah from the selected moshaf.
 * Enforces that surahId is in 1..114 and explicitly listed in moshaf.surahList.
 */
export function buildVerifiedSurahAudioUrl(
  moshaf: ReciterMoshaf,
  surahId: number,
): string | null {
  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
    return null;
  }
  if (!moshaf.surahList.includes(surahId)) {
    return null;
  }
  const server = normalizeAudioServerUrl(moshaf.server);
  if (!server) return null;
  return `${server}${String(surahId).padStart(3, "0")}.mp3`;
}

/**
 * Validates that an audio URL belongs to the selected moshaf and surah.
 */
export function verifySurahAudioUrlIdentity(
  moshaf: ReciterMoshaf,
  surahId: number,
  audioUrl: string,
): boolean {
  const expected = buildVerifiedSurahAudioUrl(moshaf, surahId);
  return expected !== null && audioUrl === expected;
}

/**
 * Resolves and validates the exact audio track (offline or remote) from one canonical
 * (reciter, moshaf) record.
 * - Never falls back to legacy reciter-only keys (prevents cross-Riwayah audio mismatches).
 * - Never silently substitutes another reciter or another Riwayah.
 * - Guarantees displayed metadata and playback URL come from the exact same verified record.
 */
export function resolveAndValidateSurahAudio(params: {
  reciter: Reciter;
  moshaf: ReciterMoshaf;
  surahId: number;
  surahName: string;
  downloads?: Record<string, DownloadedSurah>;
  isLocalFileAvailable?: (localUri: string) => boolean;
}): ResolvedSurahAudioResult {
  const { reciter, moshaf, surahId, surahName, downloads, isLocalFileAvailable } =
    params;

  if (moshaf.reciterId !== reciter.id) {
    return {
      ok: false,
      errorCode: "errors.audioIdentityMismatch",
      reason: `Moshaf ${moshaf.id} belongs to reciter ${moshaf.reciterId}, not ${reciter.id}`,
    };
  }

  const verifiedMoshaf = reciter.moshafs.find(
    (candidate) =>
      candidate.id === moshaf.id && candidate.reciterId === reciter.id,
  );
  if (!verifiedMoshaf) {
    return {
      ok: false,
      errorCode: "errors.audioIdentityMismatch",
      reason: `Moshaf ${moshaf.id} is not registered under reciter ${reciter.id}`,
    };
  }

  const remoteUrl = buildVerifiedSurahAudioUrl(verifiedMoshaf, surahId);
  if (!remoteUrl) {
    return {
      ok: false,
      errorCode: "errors.recitationUnavailable",
      reason: `Surah ${surahId} is unavailable for reciter ${reciter.id} / moshaf ${verifiedMoshaf.id}`,
    };
  }

  const key = buildTrackKey(reciter.id, surahId, verifiedMoshaf.id);
  const localEntry = downloads?.[key];

  // Offline download is ONLY eligible when key, reciterId, moshafId, and surahId ALL strictly match
  let audioUrl = remoteUrl;
  let isOffline = false;
  if (
    localEntry &&
    localEntry.key === key &&
    localEntry.reciterId === reciter.id &&
    localEntry.moshafId === verifiedMoshaf.id &&
    localEntry.surahId === surahId &&
    localEntry.localUri &&
    (isLocalFileAvailable ? isLocalFileAvailable(localEntry.localUri) : true)
  ) {
    audioUrl = localEntry.localUri;
    isOffline = true;
  } else if (!verifySurahAudioUrlIdentity(verifiedMoshaf, surahId, audioUrl)) {
    return {
      ok: false,
      errorCode: "errors.audioIdentityMismatch",
      reason: `Resolved URL does not match moshaf server ${verifiedMoshaf.server}`,
    };
  }

  return {
    ok: true,
    track: {
      key,
      recitationKey: buildRecitationKey(reciter.id, verifiedMoshaf.id),
      reciterId: reciter.id,
      moshafId: verifiedMoshaf.id,
      rewayaId: verifiedMoshaf.rewayaId,
      reciterName: reciter.name,
      reciterImageUrl: reciter.imageUrl,
      riwayah: verifiedMoshaf.name,
      style: verifiedMoshaf.style || undefined,
      surahId,
      surahName,
      audioUrl,
      format: verifiedMoshaf.format,
      isOffline,
    },
  };
}

/**
 * Resolves the exact active ayah & optional word index at `currentTimeMs` using
 * binary search over real millisecond timing entries, compensating for native
 * audio output latency (~80ms) so highlighting stays parallel with the reciter's voice.
 */
export function resolveActiveTimingPosition(
  timings: SurahTimingData | null | undefined,
  currentTimeMs: number,
  latencyLeadMs = 80,
): ActiveRecitingAyah | null {
  if (!timings || timings.ayahs.length === 0) return null;
  const effectiveMs = Math.max(0, currentTimeMs + latencyLeadMs);
  const entries = timings.ayahs;

  // Binary search for the entry containing effectiveMs
  let lo = 0;
  let hi = entries.length - 1;
  let matched: AyahTimingEntry | null = null;

  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const entry = entries[mid];
    if (effectiveMs < entry.startMs) {
      hi = mid - 1;
    } else if (effectiveMs >= entry.endMs) {
      lo = mid + 1;
    } else {
      matched = entry;
      break;
    }
  }

  // Handle brief silent gaps between adjacent ayahs by selecting the nearest valid ayah
  if (!matched) {
    if (effectiveMs < entries[0].startMs) {
      return null;
    }
    const candidateIdx = Math.min(entries.length - 1, Math.max(0, hi));
    const candidate = entries[candidateIdx];
    if (candidate && candidate.ayahNumber >= 1) {
      matched = candidate;
    }
  }

  if (!matched || matched.ayahNumber < 1) return null;

  let wordPosition: number | undefined;
  if (matched.segments && matched.segments.length > 0) {
    // Binary search word segments inside the matched ayah
    let wLo = 0;
    let wHi = matched.segments.length - 1;
    while (wLo <= wHi) {
      const wMid = (wLo + wHi) >>> 1;
      const seg = matched.segments[wMid];
      if (effectiveMs < seg.startMs) {
        wHi = wMid - 1;
      } else if (effectiveMs >= seg.endMs) {
        wLo = wMid + 1;
      } else {
        wordPosition = seg.wordPosition;
        break;
      }
    }
    if (wordPosition === undefined && wHi >= 0) {
      wordPosition = matched.segments[wHi].wordPosition;
    }
  }

  return {
    surahId: timings.surahId,
    ayahNumber: matched.ayahNumber,
    ...(wordPosition !== undefined ? { wordPosition } : {}),
  };
}

/**
 * Pure, race-safe playback orchestrator used by QuranAudioContext and verified directly by unit/integration tests.
 * Prevents:
 * - Stale audio URLs surviving reciter/Riwayah switches
 * - Out-of-order async responses overwriting newer user selections
 * - Silent fallback to another reciter when an audio source is unavailable
 * - Loss of selected reciter/Riwayah across surah switches or app reloads
 */
export interface PlaybackAdapter {
  resetAndPause: () => void;
  loadAndPlay: (
    track: ActiveTrack,
    signal: AbortSignal,
  ) => Promise<void> | void;
}

export interface PlaybackControllerDeps {
  getCatalog: () => Reciter[];
  getDownloads?: () => Record<string, DownloadedSurah>;
  isLocalFileAvailable?: (localUri: string) => boolean;
  getSurahName: (surahId: number) => string;
  verifyRemoteUrl?: (url: string, signal: AbortSignal) => Promise<boolean>;
  persistSelection?: (choice: LastReciterChoice) => void;
  loadPersistedSelection?: () => LastReciterChoice | null;
  player: PlaybackAdapter;
}

export interface PlaybackControllerState {
  selectedRecitation: ResolvedRecitationSelection | null;
  currentTrack: ActiveTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  errorCode: AudioValidationErrorCode | null;
  activeRequestId: number;
}

export function createRecitationPlaybackController(deps: PlaybackControllerDeps) {
  let state: PlaybackControllerState = {
    selectedRecitation: null,
    currentTrack: null,
    isPlaying: false,
    isBuffering: false,
    errorCode: null,
    activeRequestId: 0,
  };
  let activeAbort: AbortController | null = null;

  const cancelInFlight = () => {
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
  };

  const restoreSelection = (): ResolvedRecitationSelection | null => {
    const persisted = deps.loadPersistedSelection?.() ?? null;
    const restored = restorePersistedRecitation(deps.getCatalog(), persisted);
    state = { ...state, selectedRecitation: restored };
    return restored;
  };

  const selectRecitation = (
    reciterId: number,
    moshafId: number,
  ): ResolvedRecitationSelection | null => {
    const resolved = resolveCanonicalRecitation(
      deps.getCatalog(),
      reciterId,
      moshafId,
    );
    if (!resolved) {
      state = { ...state, errorCode: "errors.audioIdentityMismatch" };
      return null;
    }
    state = {
      ...state,
      selectedRecitation: resolved,
      errorCode: null,
    };
    deps.persistSelection?.({
      reciterId: resolved.reciter.id,
      moshafId: resolved.moshaf.id,
      recitationKey: resolved.recitationKey,
      rewayaId: resolved.moshaf.rewayaId,
    });
    return resolved;
  };

  const playRecitationSurah = async (
    reciterId: number,
    moshafId: number,
    surahId: number,
  ): Promise<ResolvedSurahAudioResult> => {
    // 1. Validate canonical selection from single source of truth
    const resolvedSelection = resolveCanonicalRecitation(
      deps.getCatalog(),
      reciterId,
      moshafId,
    );
    if (!resolvedSelection) {
      state = { ...state, errorCode: "errors.audioIdentityMismatch" };
      return {
        ok: false,
        errorCode: "errors.audioIdentityMismatch",
        reason: `No canonical recitation found for reciter=${reciterId}, moshaf=${moshafId}`,
      };
    }

    // 2. Always preserve the user's explicit reciter+Riwayah selection immediately
    const previousSelection = state.selectedRecitation;
    state = {
      ...state,
      selectedRecitation: resolvedSelection,
      errorCode: null,
    };
    deps.persistSelection?.({
      reciterId: resolvedSelection.reciter.id,
      moshafId: resolvedSelection.moshaf.id,
      recitationKey: resolvedSelection.recitationKey,
      rewayaId: resolvedSelection.moshaf.rewayaId,
    });

    // 3. Validate surah availability & resolve exact audio URL BEFORE touching playback
    const validation = resolveAndValidateSurahAudio({
      reciter: resolvedSelection.reciter,
      moshaf: resolvedSelection.moshaf,
      surahId,
      surahName: deps.getSurahName(surahId),
      downloads: deps.getDownloads?.(),
      isLocalFileAvailable: deps.isLocalFileAvailable,
    });

    if (!validation.ok) {
      // Stop any previous source if switching reciters so old audio cannot masquerade as new selection
      if (
        previousSelection?.recitationKey !== resolvedSelection.recitationKey
      ) {
        cancelInFlight();
        state.activeRequestId += 1;
        deps.player.resetAndPause();
        state = {
          ...state,
          currentTrack: null,
          isPlaying: false,
          isBuffering: false,
          errorCode: validation.errorCode,
        };
      } else {
        state = {
          ...state,
          isPlaying: false,
          isBuffering: false,
          errorCode: validation.errorCode,
        };
      }
      return validation;
    }

    // 4. Cancel obsolete requests and immediately reset previous audio source
    cancelInFlight();
    const requestId = state.activeRequestId + 1;
    const abortController = new AbortController();
    activeAbort = abortController;

    deps.player.resetAndPause();
    state = {
      ...state,
      activeRequestId: requestId,
      currentTrack: null,
      isPlaying: false,
      isBuffering: true,
      errorCode: null,
    };

    try {
      // 5. Verify remote audio availability if verifier provided (never silently fall back to another reciter)
      if (!validation.track.isOffline && deps.verifyRemoteUrl) {
        const reachable = await deps.verifyRemoteUrl(
          validation.track.audioUrl,
          abortController.signal,
        );
        if (requestId !== state.activeRequestId || abortController.signal.aborted) {
          return {
            ok: false,
            errorCode: "errors.audioPlaybackFailed",
            reason: "Superseded by newer selection",
          };
        }
        if (!reachable) {
          state = {
            ...state,
            currentTrack: null,
            isPlaying: false,
            isBuffering: false,
            errorCode: "errors.recitationUnavailable",
          };
          return {
            ok: false,
            errorCode: "errors.recitationUnavailable",
            reason: `Audio URL unreachable: ${validation.track.audioUrl}`,
          };
        }
      }

      // 6. Start playback ONLY after identity & availability verified
      await deps.player.loadAndPlay(validation.track, abortController.signal);
      if (requestId !== state.activeRequestId || abortController.signal.aborted) {
        return {
          ok: false,
          errorCode: "errors.audioPlaybackFailed",
          reason: "Superseded by newer selection",
        };
      }

      state = {
        ...state,
        currentTrack: validation.track,
        isPlaying: true,
        isBuffering: false,
        errorCode: null,
      };
      return validation;
    } catch {
      if (requestId === state.activeRequestId) {
        deps.player.resetAndPause();
        state = {
          ...state,
          currentTrack: null,
          isPlaying: false,
          isBuffering: false,
          errorCode: "errors.audioPlaybackFailed",
        };
      }
      return {
        ok: false,
        errorCode: "errors.audioPlaybackFailed",
        reason: "Playback error",
      };
    }
  };

  const switchSurah = async (
    surahId: number,
  ): Promise<ResolvedSurahAudioResult> => {
    const active = state.selectedRecitation;
    if (!active) {
      state = { ...state, errorCode: "errors.recitationUnavailable" };
      return {
        ok: false,
        errorCode: "errors.recitationUnavailable",
        reason: "No recitation selected",
      };
    }
    return playRecitationSurah(active.reciter.id, active.moshaf.id, surahId);
  };

  const stop = () => {
    cancelInFlight();
    state = {
      ...state,
      activeRequestId: state.activeRequestId + 1,
      currentTrack: null,
      isPlaying: false,
      isBuffering: false,
    };
    deps.player.resetAndPause();
  };

  return {
    getState: (): PlaybackControllerState => state,
    restoreSelection,
    selectRecitation,
    playRecitationSurah,
    switchSurah,
    stop,
  };
}
