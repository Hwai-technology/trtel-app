import { useMemo } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import {
  Bookmark,
  Heart,
  PenLine,
  History,
  BookmarkCheck,
  BookOpen,
  Download,
  Headphones,
  Mic,
  Star,
  WifiOff,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { SURAHS } from "@/constants/surahs";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { useNotes } from "@/context/NotesContext";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import LibraryCard from "@/features/quran/components/LibraryCard";
import LibrarySectionCard from "@/shared/ui/LibrarySectionCard";

const BROWN = "#8A5A24";

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const { t, formatDigits } = useTranslation();
  const { bookmarks, readingBookmark } = useBookmarks();
  const { savedVerses } = useSavedVerses();
  const { notes } = useNotes();
  const {
    reciters,
    downloads,
    savedRecordings,
    favoriteReciterIds,
    favoriteSurahIds,
  } = useQuranAudio();

  const downloadsList = useMemo(
    () =>
      Object.values(downloads).sort((a, b) => b.downloadedAt - a.downloadedAt),
    [downloads],
  );
  const totalDownloadBytes = useMemo(
    () => downloadsList.reduce((sum, item) => sum + (item.sizeBytes || 0), 0),
    [downloadsList],
  );
  const totalDownloadSizeLabel =
    totalDownloadBytes > 0
      ? `${formatDigits((totalDownloadBytes / (1024 * 1024)).toFixed(1))} MB`
      : t("common.savedLocally");

  const favoriteReciterNames = useMemo(
    () =>
      reciters
        .filter((r) => favoriteReciterIds.includes(r.id))
        .slice(0, 3)
        .map((r) => r.name)
        .join(" · "),
    [favoriteReciterIds, reciters],
  );

  const favoriteSurahNames = useMemo(
    () =>
      SURAHS.filter((s) => favoriteSurahIds.includes(s.id))
        .slice(0, 4)
        .map((s) => s.name)
        .join(" · "),
    [favoriteSurahIds],
  );

  const lastBookmark = readingBookmark ?? bookmarks[0];
  const lastSaved = savedVerses[0];
  const lastNote = notes[0];
  const lastDownload = downloadsList[0];
  const lastSavedRecitation = savedRecordings[0];

  const go = (path: string) => router.push(path as Href);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("library.title")}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <LibraryCard
          hideHeader
          bookmarks={bookmarks.length}
          savedVerses={savedVerses.length}
          notes={notes.length}
          downloads={downloadsList.length}
          onBookmarksPress={() => go("/bookmarks")}
          onSavedPress={() => go("/saved")}
          onNotesPress={() => go("/notes")}
          onDownloadsPress={() => go("/reciters?tab=downloads")}
        />

        {/* Downloaded Audio (Offline) */}
        <LibrarySectionCard
          icon={<Download size={20} color="#1E5F74" />}
          iconTint="#DFF0F6"
          title={t("library.downloads")}
          badge={
            downloadsList.length > 0
              ? t("library.countDownloads", {
                  count: formatDigits(downloadsList.length),
                  size: totalDownloadSizeLabel,
                })
              : formatDigits(0)
          }
          badgeTint="#DFF0F6"
          badgeColor="#1E5F74"
          subtitle={t("library.downloadsSubtitle")}
          footerIcon={<WifiOff size={14} color={THEME.colors.primary} />}
          footerText={
            lastDownload
              ? t("library.lastDownload", {
                  surah: lastDownload.surahName,
                  reciter: lastDownload.reciterName,
                })
              : t("library.downloadsEmpty")
          }
          onPress={() => go("/reciters?tab=downloads")}
        />

        {/* Saved Recitations */}
        <LibrarySectionCard
          icon={<Headphones size={20} color="#7A4F9E" />}
          iconTint="#EFE6F8"
          title={t("library.savedRecitations")}
          badge={t("library.countItems", {
            count: formatDigits(savedRecordings.length),
          })}
          badgeTint="#EFE6F8"
          badgeColor="#7A4F9E"
          subtitle={t("library.savedRecitationsSubtitle")}
          footerIcon={
            <Headphones size={14} color={THEME.colors.textSecondary} />
          }
          footerText={
            lastSavedRecitation
              ? t("library.lastSavedRecitation", {
                  surah: lastSavedRecitation.surahName,
                  reciter: lastSavedRecitation.reciterName,
                })
              : t("library.savedRecitationsEmpty")
          }
          onPress={() => go("/reciters?tab=saved")}
        />

        {/* Favorite Reciters */}
        <LibrarySectionCard
          icon={<Mic size={20} color={THEME.colors.primary} />}
          iconTint="#D8F3EA"
          title={t("library.favoriteReciters")}
          badge={t("library.countReciters", {
            count: formatDigits(favoriteReciterIds.length),
          })}
          badgeTint="#D8F3EA"
          badgeColor={THEME.colors.primary}
          subtitle={t("library.favoriteRecitersSubtitle")}
          footerIcon={<Heart size={14} color="#C0392B" fill="#C0392B" />}
          footerText={
            favoriteReciterNames || t("library.favoriteRecitersEmpty")
          }
          onPress={() => go("/reciters?filter=favorites")}
        />

        {/* Favorite Surahs */}
        <LibrarySectionCard
          icon={<Star size={20} color="#B8860B" fill="#C9A24D" />}
          iconTint="#FBF1D9"
          title={t("library.favoriteSurahs")}
          badge={t("library.countSurahs", {
            count: formatDigits(favoriteSurahIds.length),
          })}
          badgeTint="#FBF1D9"
          badgeColor="#8A6320"
          subtitle={t("library.favoriteSurahsSubtitle")}
          footerIcon={<Star size={14} color="#C9A24D" fill="#C9A24D" />}
          footerText={favoriteSurahNames || t("library.favoriteSurahsEmpty")}
          onPress={() => go("/quran?filter=favorites")}
        />

        {/* Bookmarks */}
        <LibrarySectionCard
          icon={<Bookmark size={20} color={BROWN} fill={BROWN} />}
          iconTint="#FBEBD3"
          title={t("library.bookmarks")}
          badge={t("library.countItems", {
            count: formatDigits(bookmarks.length),
          })}
          badgeTint="#F5DCA8"
          badgeColor={BROWN}
          subtitle={t("library.bookmarksSubtitle")}
          footerIcon={<History size={14} color={THEME.colors.textSecondary} />}
          footerText={
            lastBookmark
              ? t("library.lastBookmark", {
                  surah: lastBookmark.surahName,
                  page: formatDigits(lastBookmark.page),
                })
              : t("library.bookmarksEmpty")
          }
          onPress={() => go("/bookmarks")}
        />

        {/* Saved Verses */}
        <LibrarySectionCard
          icon={
            <Heart
              size={20}
              color={THEME.colors.primary}
              fill={THEME.colors.primary}
            />
          }
          iconTint="#CDF5EA"
          title={t("library.savedVerses")}
          badge={t("library.countItems", {
            count: formatDigits(savedVerses.length),
          })}
          badgeTint="#D8F3EA"
          badgeColor={THEME.colors.primary}
          subtitle={t("library.savedVersesSubtitle")}
          footerIcon={
            <BookmarkCheck size={14} color={THEME.colors.textSecondary} />
          }
          footerText={
            lastSaved
              ? t("library.lastSavedVerse", {
                  surah: lastSaved.surahName,
                  ayah: formatDigits(lastSaved.ayahNumber),
                })
              : t("library.savedVersesEmpty")
          }
          onPress={() => go("/saved")}
        />

        {/* Notes */}
        <LibrarySectionCard
          icon={<PenLine size={20} color="#8B3A2E" />}
          iconTint="#E8E6DF"
          title={t("library.notes")}
          badge={t("library.countItems", {
            count: formatDigits(notes.length),
          })}
          badgeTint="#E8E6DF"
          badgeColor={THEME.colors.textSecondary}
          subtitle={t("library.notesSubtitle")}
          footerIcon={<PenLine size={14} color={THEME.colors.textSecondary} />}
          footerText={
            lastNote
              ? t("library.lastNote", {
                  surah: lastNote.surahName,
                  ayah: formatDigits(lastNote.ayahNumber),
                })
              : t("library.notesEmpty")
          }
          onPress={() => go("/notes")}
        />

        {/* Closing verse card */}
        <View style={styles.quoteCard}>
          <View style={styles.quoteIcon}>
            <BookOpen size={20} color={BROWN} />
          </View>

          <View style={styles.quoteTexts}>
            <Text style={styles.quoteVerse}>
              «وَرَتِّلِ ٱلْقُرْآنَ تَرْتِيلًا»
            </Text>
            <Text style={styles.quoteSubtitle}>
              {t("library.quoteSubtitle")}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },
  quoteCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  quoteIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FBEBD3",
  },
  quoteTexts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 4,
  },
  quoteVerse: {
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 16,
    color: THEME.colors.primary,
    textAlign: "right",
  },
  quoteSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});
