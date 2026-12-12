import type { TranslationKey } from "../shared/i18n.interface";

export interface ReciterMoshaf {
  /** Authoritative MP3Quran moshaf/recitation ID (globally unique per recording) */
  id: number;
  /** Owning reciter ID — validated against Reciter.id before playback */
  reciterId: number;
  /** Full recitation label returned by the API (e.g. "حفص عن عاصم - مرتل") */
  name: string;
  /** Parsed Riwayah name (e.g. "حفص عن عاصم", "ورش عن نافع") */
  riwayah: string;
  /** Parsed recitation style (e.g. "مرتل", "مجود", "المصحف المعلم") */
  style: string;
  /** Official MP3Quran rewaya_id when provided by API v3 */
  rewayaId?: number;
  /** Official MP3Quran moshaf_type when provided by API v3 */
  moshafType?: number;
  /** Authoritative base audio directory URL returned by API v3 (always trailing slash) */
  server: string;
  surahTotal: number;
  surahList: number[];
  /** Audio file format (always "mp3" for MP3Quran v3) */
  format: "mp3";
  /** Stable composite identity key: `${reciterId}:${moshafId}` */
  recitationKey: string;
}

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  /** Optional reciter avatar/image URL when provided */
  imageUrl?: string;
  /** Primary/default moshaf (most surahs, preferring Hafs Murattal) */
  moshaf: ReciterMoshaf;
  /** All verified recitations / riwayat / styles for this reciter */
  moshafs: ReciterMoshaf[];
}

export type RiwayahFilter =
  | "all"
  | "hafs"
  | "warsh"
  | "qaloon"
  | "mujawwad"
  | "muallim"
  | "other";

export interface Mp3QuranMoshafDto {
  id?: number | string;
  name?: string;
  rewaya_id?: number | string;
  moshaf_type?: number | string;
  server?: string;
  surah_total?: number | string;
  surah_list?: string;
}

export interface Mp3QuranReciterDto {
  id?: number | string;
  name?: string;
  letter?: string;
  image?: string;
  moshaf?: Mp3QuranMoshafDto[];
}

export interface SavedRecording {
  key: string;
  reciterId: number;
  moshafId: number;
  reciterName: string;
  reciterImageUrl?: string;
  riwayah: string;
  style?: string;
  surahId: number;
  surahName: string;
  url: string;
  savedAt: number;
}

export interface DownloadedSurah {
  key: string;
  reciterId: number;
  moshafId: number;
  reciterName: string;
  reciterImageUrl?: string;
  riwayah: string;
  style?: string;
  surahId: number;
  surahName: string;
  localUri: string;
  sizeBytes: number;
  downloadedAt: number;
}

export interface ActiveTrack {
  key: string;
  recitationKey: string;
  reciterId: number;
  moshafId: number;
  rewayaId?: number;
  reciterName: string;
  reciterImageUrl?: string;
  riwayah: string;
  style?: string;
  surahId: number;
  surahName: string;
  /** Exact verified audio URL or local file URI currently loaded in the player */
  audioUrl: string;
  format: "mp3";
  isOffline: boolean;
}

export interface ActiveRecitingAyah {
  surahId: number;
  ayahNumber: number;
  /** 1-based word index within the ayah when word-level timing segments are available */
  wordPosition?: number;
}

export interface WordTimingSegment {
  /** 1-based word position inside the ayah */
  wordPosition: number;
  startMs: number;
  endMs: number;
}

export interface AyahTimingEntry {
  ayahNumber: number;
  startMs: number;
  endMs: number;
  segments?: WordTimingSegment[];
}

export interface SurahTimingData {
  surahId: number;
  reciterId: number;
  moshafId: number;
  source: "mp3quran" | "qurancom";
  ayahs: AyahTimingEntry[];
}

export interface LastReciterChoice {
  reciterId: number;
  moshafId: number;
  recitationKey?: string;
  rewayaId?: number;
}

export interface ResolvedRecitationSelection {
  reciter: Reciter;
  moshaf: ReciterMoshaf;
  recitationKey: string;
}

export interface QuranAudioContextValue {
  reciters: Reciter[];
  loadingReciters: boolean;
  favoriteReciterIds: number[];
  favoriteSurahIds: number[];
  lastReciterChoice: LastReciterChoice | null;
  selectedRecitation: ResolvedRecitationSelection | null;
  savedRecordings: SavedRecording[];
  downloads: Record<string, DownloadedSurah>;
  downloadingKey: string | null;
  currentTrack: ActiveTrack | null;
  activeTimings: SurahTimingData | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  activeAyah: ActiveRecitingAyah | null;
  errorKey: TranslationKey | null;
  error: string | null;
  clearError: () => void;
  refreshReciters: (forceRefresh?: boolean) => Promise<void>;
  selectRecitation: (reciterId: number, moshafId: number) => boolean;
  toggleFavoriteReciter: (reciterId: number) => void;
  isFavoriteReciter: (reciterId: number) => boolean;
  toggleFavoriteSurah: (surahId: number) => void;
  isFavoriteSurah: (surahId: number) => boolean;
  hasAnyDownloadForSurah: (surahId: number) => boolean;
  toggleSavedRecording: (
    reciter: Reciter,
    surahId: number,
    moshaf?: ReciterMoshaf,
  ) => void;
  isSavedRecording: (
    reciterId: number,
    surahId: number,
    moshafId: number,
  ) => boolean;
  downloadSurah: (
    reciter: Reciter,
    surahId: number,
    moshaf?: ReciterMoshaf,
  ) => Promise<void>;
  deleteDownload: (key: string) => void;
  isDownloaded: (
    reciterId: number,
    surahId: number,
    moshafId: number,
  ) => boolean;
  playSurah: (
    reciter: Reciter,
    surahId: number,
    moshaf?: ReciterMoshaf,
  ) => Promise<boolean>;
  playSurahWithSelectedRecitation: (surahId: number) => Promise<boolean>;
  playByKey: (
    reciterId: number,
    reciterName: string,
    surahId: number,
    fallbackUrl: string,
    moshafId: number,
    riwayah?: string,
  ) => Promise<boolean>;
  playFromAyah: (
    surahId: number,
    ayahNumber: number,
    override?: { reciter: Reciter; moshaf?: ReciterMoshaf },
  ) => Promise<boolean>;
  togglePlayPause: () => void;
  stopAudio: () => void;
}
