export interface Bookmark {
  id: string;
  surahId: number;
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  page: number;
  juz: number;
  hizb?: number;
  quarter?: number;
  createdAt: number;
}

export type NewBookmark = Omit<Bookmark, "id" | "createdAt">;

export interface SavedVerse {
  id: string;
  surahId: number;
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  page: number;
  juz: number;
  savedAt: number;
}

export type NewSavedVerse = Omit<SavedVerse, "id" | "savedAt">;

export interface Note {
  id: string;
  surahId: number;
  surahName: string;
  ayahNumber: number;
  ayahText: string;
  page: number;
  juz: number;
  text: string;
  createdAt: number;
  updatedAt: number;
}

export type NewNote = Omit<Note, "id" | "createdAt" | "updatedAt">;
