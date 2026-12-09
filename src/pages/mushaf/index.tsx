import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";

import { useSavedVerses } from "@/context/SavedVersesContext";
import { THEME } from "@/constants/theme";
import { SURAHS } from "@/constants/surahs";
import { type Ayah } from "@/constants/mushaf";
import { fetchAyahTafsir } from "@/constants/tafsir";
import { toArabicDigits, versesLabel } from "@/utils/arabic";
import { useNotes } from "@/context/NotesContext";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSettings } from "@/context/SettingsContext";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/components/ui/AppBar";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import type { QuickActionId } from "@/components/ui/AppQuickActions";
import MushafPageStrip from "@/components/quran/MushafPageStrip";

import MushafBody, { MushafPager } from "./MushafBody";
import MushafModals from "./MushafModals";

import {
  ayahKey,
  formatSurahTitle,
  PANEL_SWITCH_DELAY,
  READING_TABS,
  resolveSurahForPage,
  TAB_BAR_HEIGHT,
  useMushafLoader,
  type Panel,
} from "./helpers";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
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
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { fontSize, setFontSize } = useSettings();
  const { reciters, favoriteReciterIds, playSurah } = useQuranAudio();

  const pageNumber = Math.min(604, Math.max(1, Number(page) || 1));
  const { mushafPage, loadingPage, loadError } = useMushafLoader(pageNumber);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [ayahActive, setAyahActive] = useState(false);
  const [panel, setPanel] = useState<Panel>("none");
  const [previewFontSize, setPreviewFontSize] = useState<number | null>(null);
  const [tafsirText, setTafsirText] = useState<string | null>(null);

  useEffect(() => {
    setSelectedKey(null);
    setAyahActive(false);
  }, [pageNumber]);

  const surah = resolveSurahForPage(pageNumber, mushafPage?.surahId);
  const pageLabel = toArabicDigits(pageNumber);
  const surahTitle = formatSurahTitle(surah.name);
  const surahType = surah.type === "makki" ? "مكية" : "مدنية";
  const juzLabel =
    mushafPage?.juzLabel ??
    `الجزء ${toArabicDigits(Math.min(30, Math.max(1, Math.ceil(pageNumber / 20))))}`;

  const effectiveFontSize = previewFontSize ?? fontSize;
  const pageHasBookmark =
    mushafPage?.ayahs.some((a) => isBookmarked(a.surahId, a.number)) ?? false;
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
      setTafsirText("جاري تحميل التفسير...");
      openAfterSheet("tafsir");
      void fetchAyahTafsir(selectedAyah.surahId, selectedAyah.number).then(
        setTafsirText,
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

  const handleTabChange = (value: string) => {
    if (value === "font") {
      setPreviewFontSize(fontSize);
      setPanel("font");
    } else if (value === "audio") {
      const preferred =
        reciters.find((r) => favoriteReciterIds.includes(r.id)) ?? reciters[0];
      if (preferred) void playSurah(preferred, surah.id);
      else router.push("/reciters" as Href);
    } else if (value === "library") {
      router.push("/library" as Href);
    }
  };

  const goToPage = (nextPage: number) => {
    const clamped = Math.min(604, Math.max(1, nextPage));
    if (clamped !== pageNumber) router.replace(`/quran/${clamped}` as Href);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={surahTitle}
        badge={`${surahType} · ${versesLabel(surah.versesCount)}`}
        logo={logo}
      />

      <View style={[styles.tabs, contentContainer]}>
        <AppFilterTabs
          options={READING_TABS}
          value="reading"
          onChange={handleTabChange}
        />
      </View>

      <View
        style={[
          styles.page,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 12 },
        ]}
      >
        <MushafPageStrip
          edge="top"
          right={juzLabel}
          center={`صفحة ${pageLabel}`}
          left={surahTitle}
          highlightCenter
          bookmarked={pageHasBookmark}
        />

        {loadingPage && !mushafPage ? (
          <View style={styles.emptyWrap}>
            <ActivityIndicator size="large" color={THEME.colors.primary} />
            <Text style={styles.empty}>جاري تحميل الصفحة من المصحف...</Text>
          </View>
        ) : loadError && !mushafPage ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.empty}>{loadError}</Text>
          </View>
        ) : (
          <MushafBody
            startsSurah={startsSurah}
            surahTitle={surahTitle}
            surahMeta={`${surahType} · ${versesLabel(surah.versesCount)}`}
            showBasmala={showBasmala}
            basmalaAyah={basmalaAyah}
            bodyAyahs={bodyAyahs}
            effectiveFontSize={effectiveFontSize}
            ayahActive={ayahActive}
            selectedKey={selectedKey}
            isBookmarked={isBookmarked}
            onAyahPress={handleAyahPress}
          />
        )}

        <MushafPager
          pageNumber={pageNumber}
          pageLabel={pageLabel}
          onGoToPage={goToPage}
        />

        <MushafPageStrip
          edge="bottom"
          right={mushafPage?.hizbLabel ?? juzLabel}
          center={`• صفحة ${pageLabel} •`}
          left={surahTitle}
        />
      </View>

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
          const preferred =
            reciters.find((r) => favoriteReciterIds.includes(r.id)) ??
            reciters[0];
          if (preferred) void playSurah(preferred, selectedAyah.surahId);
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
    </SafeAreaView>
  );
}
