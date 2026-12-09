import { useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { THEME } from "@/constants/theme";
import { SURAHS } from "@/constants/surahs";
import { BASMALA, getMushafPage, type Ayah } from "@/constants/mushaf";
import { getTafsir, TAFSIR_SOURCE_NAME } from "@/constants/tafsir";
import { toArabicDigits, versesLabel } from "@/utils/arabic";
import { useNotes } from "@/context/NotesContext";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSettings } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/components/ui/AppBar";
import AppBottomSheet from "@/components/ui/AppBottomSheet";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import type { QuickActionId } from "@/components/ui/AppQuickActions";
import AyahSheetContent from "@/components/quran/AyahSheetContent";
import AddNoteModal from "@/components/quran/AddNoteModal";
import TafsirModal from "@/components/quran/TafsirModal";
import FontSettingsModal from "@/components/quran/FontSettingsModal";
import MushafPageStrip from "@/components/quran/MushafPageStrip";

const TAB_BAR_HEIGHT = 64;
const GOLD = "#B39A5E";
const AYAH_HIGHLIGHT = "rgba(126, 214, 195, 0.22)";

// نسبة ارتفاع السطر لحجم الخط (٥٦ ÷ ٢٤)
const LINE_HEIGHT_RATIO = 2.33;

// أي نافذة مفتوحة
type Panel = "none" | "sheet" | "note" | "tafsir" | "font";
const PANEL_SWITCH_DELAY = 350;

const READING_TABS = [
  { label: "القراءة العادية", value: "reading" },
  { label: "ضبط الخط", value: "font" },
  { label: "الاستماع للآية", value: "audio" },
  { label: "مكتبتي القرآنية", value: "library" },
];

const ayahKey = (ayah: Ayah) => `${ayah.surahId}-${ayah.number}`;

/**
 * Formats an ayah number inside ornate Quranic parentheses (﴿١﴾)
 * so the numeral always renders cleanly inside the ornament without
 * duplicating or separating an empty \u06DD glyph on Android.
 */
const formatAyahMarker = (num: number) => `\uFD3F${toArabicDigits(num)}\uFD3E`;

const logo = (
  <Image
    source={require("../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function MushafPageScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { page } = useLocalSearchParams<{ page: string }>();
  const { isSaved, toggleSaved } = useSavedVerses();
  const { addNote } = useNotes();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { fontSize, setFontSize } = useSettings();

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [ayahActive, setAyahActive] = useState(false);
  const [panel, setPanel] = useState<Panel>("none");
  const [previewFontSize, setPreviewFontSize] = useState<number | null>(null);

  const pageNumber = Number(page) || 1;
  const mushafPage = getMushafPage(pageNumber);
  const fallbackSurah =
    SURAHS.find((s) => s.page === pageNumber) ??
    [...SURAHS].reverse().find((s) => s.page <= pageNumber) ??
    SURAHS[0];
  const surah = SURAHS.find((s) => s.id === mushafPage?.surahId) ?? fallbackSurah;

  const pageLabel = toArabicDigits(pageNumber);
  const surahTitle = surah.name.startsWith("سورة") ? surah.name : `سورة ${surah.name}`;
  const surahType = surah.type === "makki" ? "مكية" : "مدنية";
  const estimatedJuz = Math.min(30, Math.max(1, Math.ceil(pageNumber / 20)));
  const juzLabel = mushafPage?.juzLabel ?? `الجزء ${toArabicDigits(estimatedJuz)}`;

  if (!mushafPage) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <AppBar
          title={surahTitle}
          badge={`${surahType} · ${versesLabel(surah.versesCount)}`}
          onBack={() => router.back()}
          logo={logo}
        />
        <View style={[styles.page, contentContainer]}>
          <MushafPageStrip
            edge="top"
            right={juzLabel}
            center={`صفحة ${pageLabel}`}
            left={surahTitle}
            highlightCenter
          />
          <View style={styles.emptyWrap}>
            <Text style={styles.empty}>هذه الصفحة غير متوفرة في العيّنة بعد</Text>
          </View>
          <MushafPageStrip
            edge="bottom"
            right={juzLabel}
            center={`• صفحة ${pageLabel} •`}
            left={surahTitle}
          />
        </View>
      </SafeAreaView>
    );
  }

  const effectiveFontSize = previewFontSize ?? fontSize;
  const pageHasBookmark = mushafPage.ayahs.some((a) =>
    isBookmarked(a.surahId, a.number),
  );

  const selectedAyah = mushafPage.ayahs.find(
    (ayah) => ayahKey(ayah) === selectedKey,
  );
  const selectedSurahName =
    SURAHS.find((s) => s.id === selectedAyah?.surahId)?.name ?? surah.name;

  // Determine if this page starts a Surah (showing dedicated Surah banner & Basmala)
  const startsSurah = mushafPage.ayahs[0]?.number === 1;
  const showBasmala = startsSurah && surah.id !== 9;
  const isFatihaBasmalaAyah = showBasmala && surah.id === 1;
  const basmalaAyah = isFatihaBasmalaAyah ? mushafPage.ayahs[0] : null;
  const bodyAyahs = isFatihaBasmalaAyah
    ? mushafPage.ayahs.slice(1)
    : mushafPage.ayahs;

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
    if (!selectedAyah) return;

    switch (action) {
      case "font":
        setAyahActive(false);
        setPreviewFontSize(fontSize);
        openAfterSheet("font");
        return;

      case "note":
        openAfterSheet("note");
        return;

      case "tafsir":
        openAfterSheet("tafsir");
        return;

      case "bookmark":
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
        return;
    }
  };

  const handleSaveNote = (text: string) => {
    if (!selectedAyah) return;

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
  };

  const handleTabChange = (value: string) => {
    if (value === "font") {
      setPreviewFontSize(fontSize);
      setPanel("font");
      return;
    }
    if (value === "library") {
      router.push("/library" as Href);
    }
  };

  const handleSaveFont = () => {
    setFontSize(effectiveFontSize);
    closePanel();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={surahTitle}
        badge={`${surahType} · ${versesLabel(surah.versesCount)}`}
        onBack={() => router.back()}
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
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 16 },
        ]}
      >
        {/* Top strip: Juz · Page Number · Surah Name */}
        <MushafPageStrip
          edge="top"
          right={mushafPage.juzLabel}
          center={`صفحة ${pageLabel}`}
          left={surahTitle}
          highlightCenter
          bookmarked={pageHasBookmark}
        />

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          {/* Surah Banner when page starts a Surah */}
          {startsSurah && (
            <View style={styles.surahBanner}>
              <Text style={styles.surahBannerTitle}>{surahTitle}</Text>
              <Text style={styles.surahBannerMeta}>
                {`${surahType} · ${versesLabel(surah.versesCount)}`}
              </Text>
            </View>
          )}

          {/* Dedicated Basmala always styled distinctly at the top */}
          {showBasmala && (
            <View style={styles.basmalaBox}>
              <Text
                style={[
                  styles.basmalaText,
                  {
                    fontSize: Math.max(effectiveFontSize, 22),
                    lineHeight: Math.round(
                      Math.max(effectiveFontSize, 22) * 2,
                    ),
                  },
                  basmalaAyah &&
                    ayahActive &&
                    ayahKey(basmalaAyah) === selectedKey &&
                    styles.selectedAyah,
                ]}
                onPress={
                  basmalaAyah ? () => handleAyahPress(basmalaAyah) : undefined
                }
              >
                {BASMALA}
                {basmalaAyah ? (
                  <Text
                    style={[
                      styles.marker,
                      { fontSize: Math.max(effectiveFontSize - 2, 18) },
                      isBookmarked(basmalaAyah.surahId, basmalaAyah.number) &&
                        styles.markerBookmarked,
                    ]}
                  >
                    {` ${formatAyahMarker(basmalaAyah.number)}`}
                  </Text>
                ) : null}
              </Text>
              <View style={styles.basmalaDivider} />
            </View>
          )}

          {/* Quran Ayahs */}
          <Text
            style={[
              styles.mushaf,
              {
                fontSize: effectiveFontSize,
                lineHeight: Math.round(effectiveFontSize * LINE_HEIGHT_RATIO),
              },
            ]}
          >
            {bodyAyahs.map((ayah) => {
              const isSelected = ayahActive && ayahKey(ayah) === selectedKey;
              const hasBookmark = isBookmarked(ayah.surahId, ayah.number);

              return (
                <Text key={ayahKey(ayah)}>
                  <Text
                    style={isSelected && styles.selectedAyah}
                    onPress={() => handleAyahPress(ayah)}
                  >
                    {ayah.text}{" "}
                    <Text
                      style={[
                        styles.marker,
                        { fontSize: Math.max(effectiveFontSize - 2, 18) },
                        hasBookmark && styles.markerBookmarked,
                      ]}
                    >
                      {formatAyahMarker(ayah.number)}
                    </Text>
                  </Text>{" "}
                </Text>
              );
            })}
          </Text>
        </ScrollView>

        {/* Bottom strip: Hizb · Page Number · Surah Name */}
        <MushafPageStrip
          edge="bottom"
          right={mushafPage.hizbLabel}
          center={`• صفحة ${pageLabel} •`}
          left={surahTitle}
        />
      </View>

      {selectedAyah && (
        <>
          <AppBottomSheet visible={panel === "sheet"} onClose={closePanel}>
            <AyahSheetContent
              surahName={selectedSurahName}
              ayahNumber={selectedAyah.number}
              ayahText={selectedAyah.text}
              locationLabel={mushafPage.quarterLabel}
              bookmarked={isBookmarked(
                selectedAyah.surahId,
                selectedAyah.number,
              )}
              onClose={closePanel}
              saved={isSaved(selectedAyah.surahId, selectedAyah.number)}
              onToggleFavorite={() =>
                toggleSaved({
                  surahId: selectedAyah.surahId,
                  surahName: selectedSurahName,
                  ayahNumber: selectedAyah.number,
                  ayahText: selectedAyah.text,
                  page: pageNumber,
                  juz: mushafPage.juz,
                })
              }
              onAction={handleQuickAction}
              onRepeatListen={() => console.log("repeat", selectedAyah.number)}
            />
          </AppBottomSheet>

          <AddNoteModal
            visible={panel === "note"}
            onClose={closePanel}
            surahName={selectedSurahName}
            ayahNumber={selectedAyah.number}
            ayahText={selectedAyah.text}
            onSave={handleSaveNote}
          />

          <TafsirModal
            visible={panel === "tafsir"}
            onClose={closePanel}
            sourceName={TAFSIR_SOURCE_NAME}
            surahName={selectedSurahName}
            ayahNumber={selectedAyah.number}
            ayahText={selectedAyah.text}
            tafsir={getTafsir(selectedAyah.surahId, selectedAyah.number)}
          />
        </>
      )}

      <FontSettingsModal
        visible={panel === "font"}
        onClose={closePanel}
        value={effectiveFontSize}
        onChange={setPreviewFontSize}
        onSave={handleSaveFont}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  flex: {
    flex: 1,
  },
  tabs: {
    paddingTop: 12,
  },
  page: {
    flex: 1,
    paddingTop: 12,
  },
  body: {
    flexGrow: 1,
    paddingVertical: 16,
  },

  surahBanner: {
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 14,
    borderRadius: THEME.radius.md,
    backgroundColor: "#EFECE0",
    borderWidth: 1,
    borderColor: THEME.colors.gold,
    gap: 2,
  },
  surahBannerTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    color: THEME.colors.primary,
    textAlign: "center",
  },
  surahBannerMeta: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },

  basmalaBox: {
    alignItems: "center",
    marginBottom: 18,
    paddingVertical: 6,
  },
  basmalaText: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: THEME.colors.primary,
    textAlign: "center",
    writingDirection: "rtl",
  },
  basmalaDivider: {
    width: 96,
    height: 2,
    borderRadius: 1,
    backgroundColor: THEME.colors.gold,
    opacity: 0.7,
    marginTop: 8,
  },

  mushaf: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: THEME.colors.text,
    textAlign: "justify",
    writingDirection: "rtl",
  },
  marker: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: GOLD,
  },
  markerBookmarked: {
    color: THEME.colors.primary,
  },
  selectedAyah: {
    backgroundColor: AYAH_HIGHLIGHT,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
