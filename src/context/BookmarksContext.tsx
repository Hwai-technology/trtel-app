import { createContext, useCallback, useContext, type ReactNode } from "react";

import { STORAGE_KEYS } from "@/constants/storageKeys";
import type { Bookmark, NewBookmark } from "@/interfaces/quran/library.interface";

import { usePersistedState } from "@/hooks/usePersistedState";

export type { Bookmark, NewBookmark };

const bookmarkId = (surahId: number, ayahNumber: number) =>
  `${surahId}-${ayahNumber}`;

type BookmarksContextValue = {
  bookmarks: Bookmark[];
  /** Dynamic active Mushaf reading marker (auto-updates as the user reads or pins an ayah) */
  readingBookmark: Bookmark | null;
  setReadingBookmark: (bookmark: NewBookmark) => void;
  isReadingBookmark: (surahId: number, ayahNumber: number) => boolean;
  isPageReadingBookmark: (page: number) => boolean;
  isBookmarked: (surahId: number, ayahNumber: number) => boolean;
  toggleBookmark: (bookmark: NewBookmark) => void;
  removeBookmark: (id: string) => void;
};

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = usePersistedState<Bookmark[]>(
    STORAGE_KEYS.quran.bookmarks,
    [],
  );
  const [readingBookmark, setReadingBookmarkState] =
    usePersistedState<Bookmark | null>(STORAGE_KEYS.quran.readingBookmark, null);

  const setReadingBookmark = useCallback(
    (bookmark: NewBookmark) => {
      const id = bookmarkId(bookmark.surahId, bookmark.ayahNumber);
      setReadingBookmarkState({
        ...bookmark,
        id,
        createdAt: Date.now(),
      });
    },
    [setReadingBookmarkState],
  );

  const isReadingBookmark = useCallback(
    (surahId: number, ayahNumber: number) =>
      readingBookmark?.id === bookmarkId(surahId, ayahNumber),
    [readingBookmark?.id],
  );

  const isPageReadingBookmark = useCallback(
    (page: number) => readingBookmark?.page === page,
    [readingBookmark?.page],
  );

  const isBookmarked = useCallback(
    (surahId: number, ayahNumber: number) =>
      bookmarks.some((b) => b.id === bookmarkId(surahId, ayahNumber)),
    [bookmarks],
  );

  const toggleBookmark = useCallback(
    (bookmark: NewBookmark) => {
      const id = bookmarkId(bookmark.surahId, bookmark.ayahNumber);

      setBookmarks((current) => {
        const exists = current.some((b) => b.id === id);
        if (exists) {
          return current.filter((b) => b.id !== id);
        }
        return [{ ...bookmark, id, createdAt: Date.now() }, ...current];
      });

      // Also move the dynamic reading marker to this ayah when pinning
      setReadingBookmarkState({
        ...bookmark,
        id,
        createdAt: Date.now(),
      });
    },
    [setBookmarks, setReadingBookmarkState],
  );

  const removeBookmark = useCallback(
    (id: string) => {
      setBookmarks((current) => current.filter((b) => b.id !== id));
    },
    [setBookmarks],
  );

  return (
    <BookmarksContext.Provider
      value={{
        bookmarks,
        readingBookmark,
        setReadingBookmark,
        isReadingBookmark,
        isPageReadingBookmark,
        isBookmarked,
        toggleBookmark,
        removeBookmark,
      }}
    >
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks() {
  const context = useContext(BookmarksContext);
  if (!context) {
    throw new Error("useBookmarks must be used within BookmarksProvider");
  }
  return context;
}
