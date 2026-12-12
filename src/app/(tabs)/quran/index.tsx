import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  FlatList,
  StyleSheet,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import { router, useLocalSearchParams, type Href } from "expo-router";
import {
  Search,
  List,
  LayoutGrid,
  Volume2,
  Star,
  WifiOff,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { SURAHS, TOTAL_SURAHS, type Surah } from "@/constants/surahs";
import { normalizeArabic, toEnglishDigits } from "@/utils/arabic";
import AppBar from "@/shared/ui/AppBar";
import AppInput from "@/shared/ui/AppInput";
import AppFilterTabs from "@/shared/ui/AppFilterTabs";
import LastReadingCard from "@/features/quran/components/LastReadingCard";
import LibraryCard from "@/features/quran/components/LibraryCard";
import ReciterPickerSheet from "@/features/quran/components/ReciterPickerSheet";
import SurahListItem from "@/features/quran/components/SurahListItem";
import MiniPlayer from "@/features/quran/pages/reciters/MiniPlayer";
import { useNotes } from "@/context/NotesContext";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";

const TAB_BAR_HEIGHT = 64;
const GOLD = "#C9A24D";
const MAKKI_COUNT = SURAHS.filter((s) => s.type === "makki").length;
const MADANI_COUNT = SURAHS.filter((s) => s.type === "madani").length;

export default function QuranScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits } = useTranslation();
  const params = useLocalSearchParams<{ filter?: string }>();
  const {
    currentTrack,
    isPlaying,
    isBuffering,
    downloads,
    favoriteSurahIds,
    isFavoriteSurah,
    toggleFavoriteSurah,
    hasAnyDownloadForSurah,
    togglePlayPause,
    stopAudio,
  } = useQuranAudio();
  const { notes } = useNotes();
  const { bookmarks, readingBookmark } = useBookmarks();
  const { savedVerses } = useSavedVerses();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [pickerSurahId, setPickerSurahId] = useState<number | null>(null);

  useEffect(() => {
    if (
      params.filter === "favorites" ||
      params.filter === "makki" ||
      params.filter === "madani" ||
      params.filter === "all"
    ) {
      setFilter(params.filter);
    }
  }, [params.filter]);

  const filterOptions = useMemo(
    () => [
      {
        label: t("quran.filterAll", { count: formatDigits(SURAHS.length) }),
        value: "all",
      },
      {
        label: t("quran.filterMakki", { count: formatDigits(MAKKI_COUNT) }),
        value: "makki",
      },
      {
        label: t("quran.filterMadani", { count: formatDigits(MADANI_COUNT) }),
        value: "madani",
      },
      {
        label: t("quran.filterFavorites", {
          count: formatDigits(favoriteSurahIds.length),
        }),
        value: "favorites",
      },
    ],
    [favoriteSurahIds.length, formatDigits, t],
  );

  const visibleSurahs = useMemo(() => {
    const rawText = query.trim();
    const normalizedText = normalizeArabic(rawText);
    const englishDigits = toEnglishDigits(rawText);

    return SURAHS.filter((surah) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "favorites"
          ? favoriteSurahIds.includes(surah.id)
          : surah.type === filter);

      const matchesQuery =
        rawText === "" ||
        normalizeArabic(surah.name).includes(normalizedText) ||
        String(surah.id) === englishDigits;

      return matchesFilter && matchesQuery;
    });
  }, [favoriteSurahIds, filter, query]);

  const latestBookmark = readingBookmark ?? bookmarks[0];
  const lastPage = latestBookmark?.page ?? 1;
  const lastSurahId = latestBookmark?.surahId ?? 1;
  const lastSurahName = latestBookmark
    ? latestBookmark.surahName.startsWith("سورة")
      ? latestBookmark.surahName
      : t("quran.surahPrefix", { name: latestBookmark.surahName })
    : t("quran.surahPrefix", { name: "الفاتحة" });
  const lastDetails = latestBookmark
    ? t("quran.shortReadingMeta", {
        ayah: formatDigits(latestBookmark.ayahNumber),
        page: formatDigits(latestBookmark.page),
        juz: formatDigits(latestBookmark.juz),
      })
    : t("quran.shortReadingMeta", {
        ayah: formatDigits(1),
        page: formatDigits(1),
        juz: formatDigits(1),
      });
  const lastProgress = Math.min(
    100,
    Math.max(1, Math.round((lastPage / 604) * 100)),
  );

  const header = (
    <View style={styles.header}>
      <LastReadingCard
        surahName={lastSurahName}
        details={lastDetails}
        progress={lastProgress}
        timeAgo={t("quran.pageOfTotal", {
          page: formatDigits(lastPage),
          total: formatDigits(604),
        })}
        onContinue={() => router.push(`/quran/${lastPage}` as Href)}
        onPlay={() => setPickerSurahId(lastSurahId)}
      />

      <LibraryCard
        bookmarks={bookmarks.length}
        savedVerses={savedVerses.length}
        notes={notes.length}
        downloads={Object.keys(downloads).length}
        onPress={() => router.push("/library" as Href)}
        onBookmarksPress={() => router.push("/bookmarks" as Href)}
        onSavedPress={() => router.push("/saved" as Href)}
        onNotesPress={() => router.push("/notes" as Href)}
        onDownloadsPress={() => router.push("/reciters?tab=downloads" as Href)}
      />
      <AppInput
        value={query}
        onChangeText={setQuery}
        placeholder={t("quran.searchPlaceholder")}
        icon={<Search size={20} color={THEME.colors.textSecondary} />}
      />

      <AppFilterTabs
        options={filterOptions}
        value={filter}
        onChange={setFilter}
      />

      <View style={styles.indexHeader}>
        <View style={styles.indexTitleRow}>
          <Text style={styles.indexTitle}>{t("quran.surahIndex")}</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {t("quran.surahCount", { count: formatDigits(TOTAL_SURAHS) })}
            </Text>
          </View>
        </View>

        <View style={styles.viewToggle}>
          <Pressable
            onPress={() => setViewMode("list")}
            style={[
              styles.toggleButton,
              viewMode === "list" && styles.toggleActive,
            ]}
          >
            <List size={16} color={THEME.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => setViewMode("grid")}
            style={[
              styles.toggleButton,
              viewMode === "grid" && styles.toggleActive,
            ]}
          >
            <LayoutGrid size={16} color={THEME.colors.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );

  const renderSurahItem = ({ item }: { item: Surah }) => {
    const fav = isFavoriteSurah(item.id);
    const offline = hasAnyDownloadForSurah(item.id);

    if (viewMode === "grid") {
      return (
        <Pressable
          style={styles.gridCard}
          onPress={() => router.push(`/quran/${item.page}` as Href)}
        >
          <View style={styles.gridTopRow}>
            <View style={styles.gridNumBox}>
              <Text style={styles.gridNum}>{formatDigits(item.id)}</Text>
            </View>
            <View style={styles.gridActions}>
              <Pressable
                onPress={() => toggleFavoriteSurah(item.id)}
                hitSlop={6}
              >
                <Star
                  size={15}
                  color={fav ? GOLD : THEME.colors.textSecondary}
                  fill={fav ? GOLD : "none"}
                />
              </Pressable>
              <Pressable
                onPress={() => setPickerSurahId(item.id)}
                hitSlop={6}
                style={styles.gridPlayBtn}
              >
                <Volume2 size={15} color={THEME.colors.primary} />
              </Pressable>
            </View>
          </View>
          <Text style={styles.gridName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.gridMetaRow}>
            <Text style={styles.gridMeta} numberOfLines={1}>
              {`${item.type === "makki" ? t("quran.makki") : t("quran.madani")} · ${formatDigits(item.versesCount)}`}
            </Text>
            {offline ? (
              <WifiOff size={11} color={THEME.colors.primary} />
            ) : null}
          </View>
        </Pressable>
      );
    }

    return (
      <SurahListItem
        surah={item}
        isFavorite={fav}
        hasOfflineAudio={offline}
        onPress={() => {
          router.push(`/quran/${item.page}` as Href);
        }}
        onPlayAudio={() => setPickerSurahId(item.id)}
        onToggleFavorite={() => toggleFavoriteSurah(item.id)}
      />
    );
  };

  const miniPlayerBottomOffset = TAB_BAR_HEIGHT + insets.bottom + 8;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("quran.title")}
        onBack={() => router.navigate("/" as Href)}
        logo={
          <Image
            source={require("../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <FlatList
        key={viewMode}
        data={visibleSurahs}
        numColumns={viewMode === "grid" ? 2 : 1}
        columnWrapperStyle={viewMode === "grid" ? styles.gridRow : undefined}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderSurahItem}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={styles.empty}>{t("common.noResults")}</Text>
        }
        initialNumToRender={16}
        maxToRenderPerBatch={16}
        windowSize={11}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          contentContainer,
          {
            paddingBottom:
              TAB_BAR_HEIGHT + insets.bottom + (currentTrack ? 104 : 24),
          },
        ]}
      />

      {currentTrack ? (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          isBuffering={isBuffering}
          bottomInset={insets.bottom}
          bottomOffset={miniPlayerBottomOffset}
          onTogglePlayPause={togglePlayPause}
          onStop={stopAudio}
          onSwitchReciter={() => setPickerSurahId(currentTrack.surahId)}
        />
      ) : null}

      <ReciterPickerSheet
        visible={pickerSurahId !== null}
        surahId={pickerSurahId}
        onClose={() => setPickerSurahId(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    gap: 16,
    marginBottom: 16,
  },

  indexHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  indexTitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  indexTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.text,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
  },
  countText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },

  viewToggle: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 10,
    backgroundColor: "#ECE9DF",
  },
  toggleButton: {
    width: 30,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleActive: {
    backgroundColor: "#FFFFFF",
  },

  gridRow: {
    flexDirection: "row-reverse",
    gap: 12,
    marginBottom: 12,
  },
  gridCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 8,
    alignItems: "flex-end",
    ...THEME.shadows.small,
  },
  gridTopRow: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  gridActions: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  gridNumBox: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#F3F1EA",
    alignItems: "center",
    justifyContent: "center",
  },
  gridNum: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    color: THEME.colors.text,
  },
  gridPlayBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#E3F2ED",
    alignItems: "center",
    justifyContent: "center",
  },
  gridName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  gridMetaRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  gridMeta: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 32,
  },
});
