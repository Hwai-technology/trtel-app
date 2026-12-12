import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export interface ReciterMoshaf {
  id: number;
  name: string;
  server: string;
  surahTotal: number;
  surahList: number[];
}

export interface Reciter {
  id: number;
  name: string;
  letter: string;
  /** Primary/default moshaf (most surahs) */
  moshaf: ReciterMoshaf;
  /** All available recitations / riwayat / qiraat for this reciter */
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
  server?: string;
  surah_total?: number | string;
  surah_list?: string;
}

export interface Mp3QuranReciterDto {
  id?: number | string;
  name?: string;
  letter?: string;
  moshaf?: Mp3QuranMoshafDto[];
}

export interface SavedRecording {
  key: string;
  reciterId: number;
  moshafId?: number;
  reciterName: string;
  riwayah: string;
  surahId: number;
  surahName: string;
  url: string;
  savedAt: number;
}

export interface DownloadedSurah {
  key: string;
  reciterId: number;
  moshafId?: number;
  reciterName: string;
  riwayah: string;
  surahId: number;
  surahName: string;
  localUri: string;
  sizeBytes: number;
  downloadedAt: number;
}

export interface ActiveTrack {
  key: string;
  reciterId: number;
  moshafId?: number;
  reciterName: string;
  riwayah?: string;
  surahId: number;
  surahName: string;
  isOffline: boolean;
}

export interface ActiveRecitingAyah {
  surahId: number;
  ayahNumber: number;
}

export interface LastReciterChoice {
  reciterId: number;
  moshafId: number;
}

export interface QuranAudioContextValue {
  reciters: Reciter[];
  loadingReciters: boolean;
  favoriteReciterIds: number[];
  favoriteSurahIds: number[];
  lastReciterChoice: LastReciterChoice | null;
  savedRecordings: SavedRecording[];
  downloads: Record<string, DownloadedSurah>;
  downloadingKey: string | null;
  currentTrack: ActiveTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  activeAyah: ActiveRecitingAyah | null;
  errorKey: TranslationKey | null;
  error: string | null;
  clearError: () => void;
  refreshReciters: (forceRefresh?: boolean) => Promise<void>;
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
    moshafId?: number,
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
    moshafId?: number,
  ) => boolean;
  playSurah: (
    reciter: Reciter,
    surahId: number,
    moshaf?: ReciterMoshaf,
  ) => Promise<void>;
  playByKey: (
    reciterId: number,
    reciterName: string,
    surahId: number,
    fallbackUrl: string,
    moshafId?: number,
    riwayah?: string,
  ) => Promise<void>;
  playFromAyah: (surahId: number, ayahNumber: number) => Promise<void>;
  togglePlayPause: () => void;
  stopAudio: () => void;
}
