import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  PanResponder,
  Pressable,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";

import { useSavedVerses } from "@/context/SavedVersesContext";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { THEME } from "@/constants/theme";
import { SURAHS } from "@/constants/surahs";
import { type Ayah } from "@/constants/mushaf";
import { usePersistedState } from "@/hooks/usePersistedState";
import { fetchAyahTafsir } from "@/services/tafsirApi";
import { versesLabel } from "@/utils/arabic";
import { useNotes } from "@/context/NotesContext";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSettings } from "@/context/SettingsContext";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { resolveActiveTimingPosition } from "@/services/recitationIdentity";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/shared/ui/AppBar";
import AppFilterTabs from "@/shared/ui/AppFilterTabs";
import type { QuickActionId } from "@/shared/ui/AppQuickActions";
import MushafPageStrip from "@/features/quran/components/MushafPageStrip";
import ReciterPickerSheet from "@/features/quran/components/ReciterPickerSheet";
import MiniPlayer from "@/features/quran/pages/reciters/MiniPlayer";

import MushafBody, { MushafPager } from "./MushafBody";
import MushafImageView from "./MushafImageView";
import MushafModals from "./MushafModals";
import MushafPageAyahsModal from "./MushafPageAyahsModal";

import {
  ayahKey,
  formatSurahTitle,
  PANEL_SWITCH_DELAY,
  READING_TAB_KEYS,
  resolveSurahForPage,
  TAB_BAR_HEIGHT,
  useMushafLoader,
  type MushafViewMode,
  type Panel,
} from "./helpers";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function MushafPageView() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { page } = useLocalSearchParams<{ page: string }>();
  const { isSaved, toggleSaved } = useSavedVerses();
  const { addNote } = useNotes();
  const {
    isBookmarked,
    toggleBookmark,
    readingBookmark,
    setReadingBookmark,
    isReadingBookmark,
    isPageReadingBookmark,
  } = useBookmarks();
  const { fontSize, setFontSize, t, formatDigits, locale } = useSettings();
  const {
    selectedRecitation,
    currentTrack,
    activeTimings,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    activeAyah,
    playFromAyah,
    togglePlayPause,
    stopAudio,
  } = useQuranAudio();

  const pageNumber = Math.min(604, Math.max(1, Number(page) || 1));
  const { mushafPage, loadingPage, loadErrorKey, retry } =
    useMushafLoader(pageNumber);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [ayahActive, setAyahActive] = useState(false);
  const [panel, setPanel] = useState<Panel>("none");
  const [previewFontSize, setPreviewFontSize] = useState<number | null>(null);
  const [tafsirText, setTafsirText] = useState<string | null>(null);
  const [pickerSurahId, setPickerSurahId] = useState<number | null>(null);
  const [pickerStartAyah, setPickerStartAyah] = useState<number | null>(null);
  const [showChrome, setShowChrome] = useState(false);
  const [showPageAyahs, setShowPageAyahs] = useState(false);
  const [viewMode, setViewMode] = usePersistedState<MushafViewMode>(
    STORAGE_KEYS.settings.mushafViewMode,
    "image",
  );

  const toggleChrome = useCallback(() => {
    setShowChrome((prev) => !prev);
  }, []);

  useEffect(() => {
    setSelectedKey(null);
    setAyahActive(false);
  }, [pageNumber]);

  const surah = resolveSurahForPage(pageNumber, mushafPage?.surahId);
  const pageLabel = formatDigits(pageNumber);
  const surahTitle = formatSurahTitle(surah.name);
  const surahType = surah.type === "makki" ? t("quran.makki") : t("quran.madani");
  const juzLabel =
    locale === "ar" && mushafPage?.juzLabel
      ? mushafPage.juzLabel
      : t("quran.juzLabel", {
          juz: formatDigits(Math.min(30, Math.max(1, Math.ceil(pageNumber / 20)))),
        });
  const readingTabs = READING_TAB_KEYS.map((tab) => ({
    label: t(tab.labelKey),
    value: tab.value,
  }));

  const effectiveFontSize = previewFontSize ?? fontSize;
  const isAyahMarked = useCallback(
    (surahId: number, num: number) =>
      isBookmarked(surahId, num) || isReadingBookmark(surahId, num),
    [isBookmarked, isReadingBookmark],
  );
  const pageHasBookmark =
    isPageReadingBookmark(pageNumber) ||
    (mushafPage?.ayahs.some((a) => isBookmarked(a.surahId, a.number)) ?? false);

  const defaultSurahName = surah.name;

  // Dynamically update the active reading marker whenever the user navigates to a page
  useEffect(() => {
    if (!mushafPage || mushafPage.ayahs.length === 0) return;
    if (readingBookmark?.page === pageNumber) return;
    const firstAyah = mushafPage.ayahs[0];
    const firstSurahName =
      SURAHS.find((s) => s.id === firstAyah.surahId)?.name ?? defaultSurahName;
    setReadingBookmark({
      surahId: firstAyah.surahId,
      surahName: firstSurahName,
      ayahNumber: firstAyah.number,
      ayahText: firstAyah.text,
      page: pageNumber,
      juz: mushafPage.juz,
      hizb: mushafPage.hizb,
      quarter: mushafPage.quarter,
    });
  }, [
    defaultSurahName,
    mushafPage,
    pageNumber,
    readingBookmark?.page,
    setReadingBookmark,
  ]);

  const handlePinCurrentPage = () => {
    if (!mushafPage || mushafPage.ayahs.length === 0) return;
    const firstAyah = mushafPage.ayahs[0];
    const firstSurahName =
      SURAHS.find((s) => s.id === firstAyah.surahId)?.name ?? defaultSurahName;
    setReadingBookmark({
      surahId: firstAyah.surahId,
      surahName: firstSurahName,
      ayahNumber: firstAyah.number,
      ayahText: firstAyah.text,
      page: pageNumber,
      juz: mushafPage.juz,
      hizb: mushafPage.hizb,
      quarter: mushafPage.quarter,
    });
  };

  // Millisecond-accurate real-time ayah & word highlighting:
  // 1. Exact verse-by-verse activeAyah (+ Quran.com word segments when available)
  // 2. Exact MP3Quran / Quran.com millisecond timing table matched to the active reciter & moshaf
  // 3. Fallback ratio ONLY when the reciter has no published timing table
  const liveRecitingPosition = useMemo(() => {
    if (activeAyah) {
      if (
        activeTimings &&
        activeTimings.surahId === activeAyah.surahId &&
        activeTimings.source === "qurancom"
      ) {
        const entry = activeTimings.ayahs.find(
          (a) => a.ayahNumber === activeAyah.ayahNumber,
        );
        if (entry?.segments && entry.segments.length > 0) {
          // Verse audio playback currentTime starts at 0 relative to the ayah start
          const relativeMs = entry.startMs + currentTime * 1000 + 80;
          const pos = resolveActiveTimingPosition(activeTimings, relativeMs, 0);
          if (pos && pos.ayahNumber === activeAyah.ayahNumber) {
            return pos;
          }
        }
      }
      return activeAyah;
    }

    if (!currentTrack || !isPlaying) return null;

    if (
      activeTimings &&
      activeTimings.surahId === currentTrack.surahId &&
      activeTimings.reciterId === currentTrack.reciterId &&
      activeTimings.moshafId === currentTrack.moshafId
    ) {
      return resolveActiveTimingPosition(activeTimings, currentTime * 1000, 80);
    }

    if (duration <= 0) return null;
    const trackSurah = SURAHS.find((s) => s.id === currentTrack.surahId);
    if (!trackSurah) return null;
    const ratio = Math.min(0.9999, Math.max(0, (currentTime + 0.08) / duration));
    const approxAyah = Math.min(
      trackSurah.versesCount,
      Math.max(1, Math.floor(ratio * trackSurah.versesCount) + 1),
    );
    return { surahId: currentTrack.surahId, ayahNumber: approxAyah };
  }, [activeAyah, activeTimings, currentTime, currentTrack, duration, isPlaying]);

  const recitingKey = liveRecitingPosition
    ? `${liveRecitingPosition.surahId}-${liveRecitingPosition.ayahNumber}`
    : null;
  const recitingWordKey =
    liveRecitingPosition && liveRecitingPosition.wordPosition !== undefined
      ? `${liveRecitingPosition.surahId}-${liveRecitingPosition.ayahNumber}-${liveRecitingPosition.wordPosition}`
      : null;

  const selectedAyah = mushafPage?.ayahs.find((a) => ayahKey(a) === selectedKey);
  const selectedSurahName =
    SURAHS.find((s) => s.id === selectedAyah?.surahId)?.name ?? surah.name;

  const startsSurah = mushafPage?.ayahs[0]?.number === 1;
  const showBasmala = Boolean(startsSurah && surah.id !== 9);
  const isFatihaBasmala = showBasmala && surah.id === 1;
  const basmalaAyah = isFatihaBasmala && mushafPage ? mushafPage.ayahs[0] : null;
  const bodyAyahs = mushafPage
    ? isFatihaBasmala
      ? mushafPage.ayahs.slice(1)
      : mushafPage.ayahs
    : [];

  const handleAyahPress = (ayah: Ayah) => {
    setSelectedKey(ayahKey(ayah));
    setAyahActive(true);
    setPanel("sheet");
  };

  const closePanel = () => {
    setPanel("none");
    setAyahActive(false);
    setPreviewFontSize(null);
  };

  const openAfterSheet = (next: Panel) => {
    setPanel("none");
    setTimeout(() => setPanel(next), PANEL_SWITCH_DELAY);
  };

  const handleQuickAction = (action: QuickActionId) => {
    if (!selectedAyah || !mushafPage) return;
    if (action === "font") {
      setAyahActive(false);
      setPreviewFontSize(fontSize);
      openAfterSheet("font");
    } else if (action === "note") {
      openAfterSheet("note");
    } else if (action === "tafsir") {
      setTafsirText(t("quran.loadingTafsir"));
      openAfterSheet("tafsir");
      void fetchAyahTafsir(selectedAyah.surahId, selectedAyah.number).then(
        (res) => setTafsirText(res ?? t("errors.tafsirLoadFailed")),
      );
    } else if (action === "bookmark") {
      toggleBookmark({
        surahId: selectedAyah.surahId,
        surahName: selectedSurahName,
        ayahNumber: selectedAyah.number,
        ayahText: selectedAyah.text,
        page: pageNumber,
        juz: mushafPage.juz,
        hizb: mushafPage.hizb,
        quarter: mushafPage.quarter,
      });
      closePanel();
    }
  };

  const pageStartAyah = selectedAyah ?? mushafPage?.ayahs[0] ?? null;

  const isListeningOnThisPage = Boolean(
    isPlaying &&
      liveRecitingPosition &&
      mushafPage?.ayahs.some(
        (a) =>
          a.surahId === liveRecitingPosition.surahId &&
          a.number === liveRecitingPosition.ayahNumber,
      ),
  );

  const handleListenFromCurrentPage = () => {
    if (isListeningOnThisPage) {
      togglePlayPause();
      return;
    }
    const targetSurahId = pageStartAyah?.surahId ?? surah.id;
    const targetAyahNum = pageStartAyah?.number ?? 1;
    if (selectedRecitation) {
      void playFromAyah(targetSurahId, targetAyahNum);
    } else {
      setPickerSurahId(targetSurahId);
      setPickerStartAyah(targetAyahNum);
    }
  };

  const handleTabChange = (value: string) => {
    if (value === "image" || value === "text") {
      setViewMode(value);
      setShowChrome(false);
    } else if (value === "ayahs") {
      setShowChrome(false);
      setShowPageAyahs(true);
    } else if (value === "audio") {
      setShowChrome(false);
      setPickerSurahId(pageStartAyah?.surahId ?? surah.id);
      setPickerStartAyah(pageStartAyah?.number ?? 1);
    }
  };

  const goToPage = useCallback(
    (nextPage: number) => {
      const clamped = Math.min(604, Math.max(1, nextPage));
      if (clamped !== pageNumber) router.replace(`/quran/${clamped}` as Href);
    },
    [pageNumber],
  );

  // Auto-turn Mushaf page when live timed recitation advances past the current page
  // (both next ayah in the same surah AND when advancing to the next surah starting on the next page)
  useEffect(() => {
    if (!liveRecitingPosition || !mushafPage || mushafPage.ayahs.length === 0) return;
    if (pageNumber >= 604) return;
    const lastAyahOnPage = mushafPage.ayahs[mushafPage.ayahs.length - 1];
    const sameSurahAyahs = mushafPage.ayahs.filter(
      (a) => a.surahId === liveRecitingPosition.surahId,
    );
    if (sameSurahAyahs.length > 0) {
      const lastOnPage = sameSurahAyahs[sameSurahAyahs.length - 1];
      if (liveRecitingPosition.ayahNumber > lastOnPage.number) {
        goToPage(pageNumber + 1);
      }
      return;
    }
    if (liveRecitingPosition.surahId === lastAyahOnPage.surahId + 1) {
      goToPage(pageNumber + 1);
    }
  }, [goToPage, liveRecitingPosition, mushafPage, pageNumber]);

  // Horizontal swipe gesture for Mushaf page turning (RTL book: swipe right = next page, swipe left = previous page)
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 28 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.4,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx > 50) {
            goToPage(pageNumber + 1);
          } else if (gesture.dx < -50) {
            goToPage(pageNumber - 1);
          }
        },
      }),
    [goToPage, pageNumber],
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View
        style={[
          styles.page,
          contentContainer,
          { paddingBottom: insets.bottom > 0 ? 8 : 12 },
        ]}
        {...panResponder.panHandlers}
      >
        <MushafPageStrip
          edge="top"
          right={juzLabel}
          center={t("quran.pageLabel", { page: pageLabel })}
          left={surahTitle}
          highlightCenter
          bookmarked={pageHasBookmark}
          onPressBookmark={handlePinCurrentPage}
          listenLabel={
            isListeningOnThisPage
              ? t("quran.pausePageListen")
              : t("quran.listenFromHere")
          }
          isListeningHere={isListeningOnThisPage}
          onPressListenFromHere={handleListenFromCurrentPage}
        />

        {viewMode === "image" ? (
          <MushafImageView
            pageNumber={pageNumber}
            onToggleChrome={toggleChrome}
            onLongPressPage={() => setShowPageAyahs(true)}
          />
        ) : loadingPage && !mushafPage ? (
          <View style={styles.emptyWrap}>
            <ActivityIndicator size="large" color={THEME.colors.primary} />
            <Text style={styles.empty}>{t("quran.loadingPage")}</Text>
          </View>
        ) : loadErrorKey && !mushafPage ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.empty}>{t(loadErrorKey)}</Text>
            <Pressable
              onPress={retry}
              style={{
                marginTop: 12,
                paddingHorizontal: 18,
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: THEME.colors.primary,
              }}
            >
              <Text
                style={{
                  fontFamily: THEME.typography.fontFamily.bold,
                  fontSize: 13,
                  color: "#FFFFFF",
                }}
              >
                {t("common.retry")}
              </Text>
            </Pressable>
          </View>
        ) : (
          <MushafBody
            pageNumber={pageNumber}
            startsSurah={startsSurah}
            surahTitle={surahTitle}
            surahMeta={`${surahType} · ${versesLabel(surah.versesCount)}`}
            showBasmala={showBasmala}
            basmalaAyah={basmalaAyah}
            bodyAyahs={bodyAyahs}
            allAyahs={mushafPage?.ayahs ?? bodyAyahs}
            lines={mushafPage?.lines}
            effectiveFontSize={effectiveFontSize}
            ayahActive={ayahActive}
            selectedKey={selectedKey}
            recitingKey={recitingKey}
            recitingWordKey={recitingWordKey}
            isBookmarked={isAyahMarked}
            onAyahPress={handleAyahPress}
            onToggleChrome={toggleChrome}
          />
        )}

        <MushafPageStrip
          edge="bottom"
          right={locale === "ar" ? (mushafPage?.hizbLabel ?? juzLabel) : juzLabel}
          center={t("quran.pageBullet", { page: pageLabel })}
          left={surahTitle}
        />
      </View>

      {showChrome ? (
        <View style={[styles.topOverlay, { paddingTop: insets.top }]}>
          <AppBar
            title={surahTitle}
            badge={`${surahType} · ${versesLabel(surah.versesCount)}`}
            logo={logo}
          />
          <View style={[styles.tabs, contentContainer]}>
            <AppFilterTabs
              options={readingTabs}
              value={viewMode}
              onChange={handleTabChange}
            />
          </View>
        </View>
      ) : null}

      {showChrome ? (
        <View
          style={[
            styles.bottomOverlay,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <View style={contentContainer}>
            <MushafPager
              pageNumber={pageNumber}
              pageLabel={pageLabel}
              onGoToPage={goToPage}
            />
          </View>
        </View>
      ) : null}

      <MushafModals
        panel={panel}
        selectedAyah={selectedAyah}
        mushafPage={mushafPage}
        selectedSurahName={selectedSurahName}
        pageNumber={pageNumber}
        isBookmarked={
          selectedAyah
            ? isBookmarked(selectedAyah.surahId, selectedAyah.number)
            : false
        }
        isSaved={
          selectedAyah
            ? isSaved(selectedAyah.surahId, selectedAyah.number)
            : false
        }
        tafsirText={tafsirText}
        effectiveFontSize={effectiveFontSize}
        onClose={closePanel}
        onToggleFavorite={() => {
          if (!selectedAyah || !mushafPage) return;
          toggleSaved({
            surahId: selectedAyah.surahId,
            surahName: selectedSurahName,
            ayahNumber: selectedAyah.number,
            ayahText: selectedAyah.text,
            page: pageNumber,
            juz: mushafPage.juz,
          });
        }}
        onQuickAction={handleQuickAction}
        onRepeatListen={() => {
          if (!selectedAyah) return;
          closePanel();
          void playFromAyah(selectedAyah.surahId, selectedAyah.number);
        }}
        onSaveNote={(text) => {
          if (!selectedAyah || !mushafPage) return;
          addNote({
            surahId: selectedAyah.surahId,
            surahName: selectedSurahName,
            ayahNumber: selectedAyah.number,
            ayahText: selectedAyah.text,
            page: pageNumber,
            juz: mushafPage.juz,
            text,
          });
          closePanel();
        }}
        onChangeFontSize={setPreviewFontSize}
        onSaveFontSize={() => {
          setFontSize(effectiveFontSize);
          closePanel();
        }}
      />

      {currentTrack ? (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          isBuffering={isBuffering}
          bottomInset={insets.bottom}
          bottomOffset={TAB_BAR_HEIGHT + insets.bottom + 4}
          onTogglePlayPause={togglePlayPause}
          onStop={stopAudio}
          onSwitchReciter={() => {
            setPickerSurahId(pageStartAyah?.surahId ?? currentTrack.surahId);
            setPickerStartAyah(
              liveRecitingPosition?.ayahNumber ?? pageStartAyah?.number ?? 1,
            );
          }}
        />
      ) : null}

      <MushafPageAyahsModal
        visible={showPageAyahs}
        pageNumber={pageNumber}
        ayahs={mushafPage?.ayahs ?? []}
        onClose={() => setShowPageAyahs(false)}
        onSelectAyah={handleAyahPress}
      />

      <ReciterPickerSheet
        visible={pickerSurahId !== null}
        surahId={pickerSurahId}
        startAyahNumber={pickerStartAyah}
        onClose={() => {
          setPickerSurahId(null);
          setPickerStartAyah(null);
        }}
      />
    </SafeAreaView>
  );
}
