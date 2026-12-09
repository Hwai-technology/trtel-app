import type { Reciter } from "@/services/recitersApi";

export type SavedRecording = {
  key: string;
  reciterId: number;
  reciterName: string;
  riwayah: string;
  surahId: number;
  surahName: string;
  url: string;
  savedAt: number;
};

export type DownloadedSurah = {
  key: string;
  reciterId: number;
  reciterName: string;
  riwayah: string;
  surahId: number;
  surahName: string;
  localUri: string;
  sizeBytes: number;
  downloadedAt: number;
};

export type ActiveTrack = {
  key: string;
  reciterId: number;
  reciterName: string;
  surahId: number;
  surahName: string;
  isOffline: boolean;
};

export type QuranAudioContextValue = {
  reciters: Reciter[];
  loadingReciters: boolean;
  favoriteReciterIds: number[];
  savedRecordings: SavedRecording[];
  downloads: Record<string, DownloadedSurah>;
  downloadingKey: string | null;
  currentTrack: ActiveTrack | null;
  isPlaying: boolean;
  error: string | null;
  refreshReciters: () => Promise<void>;
  toggleFavoriteReciter: (reciterId: number) => void;
  isFavoriteReciter: (reciterId: number) => boolean;
  toggleSavedRecording: (reciter: Reciter, surahId: number) => void;
  isSavedRecording: (reciterId: number, surahId: number) => boolean;
  downloadSurah: (reciter: Reciter, surahId: number) => Promise<void>;
  deleteDownload: (key: string) => void;
  isDownloaded: (reciterId: number, surahId: number) => boolean;
  playSurah: (reciter: Reciter, surahId: number) => Promise<void>;
  playByKey: (
    reciterId: number,
    reciterName: string,
    surahId: number,
    fallbackUrl: string,
  ) => Promise<void>;
  togglePlayPause: () => void;
  stopAudio: () => void;
};
