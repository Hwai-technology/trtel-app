import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { BASMALA, type Ayah } from "@/constants/mushaf";
import { SURAHS } from "@/constants/surahs";
import { FONT_SIZE_DEFAULT, useTranslation } from "@/context/SettingsContext";
import type { MushafLine } from "@/interfaces/quran/mushaf.interface";
import { sanitizeUthmanicText } from "@/services/quranApi";

import {
  ayahKey,
  computeAutoFitFontSize,
  formatAyahMarker,
  formatSurahTitle,
  LINE_HEIGHT_RATIO,
} from "./helpers";
import { styles } from "./styles";

export function MushafPager({
  pageNumber,
  pageLabel,
  onGoToPage,
}: {
  pageNumber: number;
  pageLabel: string;
  onGoToPage: (page: number) => void;
}) {
  const { t, formatDigits } = useTranslation();

  return (
    <View style={styles.pagerRow}>
      <Pressable
        style={[styles.pagerBtn, pageNumber <= 1 && styles.pagerBtnDisabled]}
        disabled={pageNumber <= 1}
        onPress={() => onGoToPage(pageNumber - 1)}
      >
        <ChevronRight size={16} color={THEME.colors.primary} />
        <Text style={styles.pagerText}>{t("quran.prevPage")}</Text>
      </Pressable>

      <Text style={styles.pagerCenter}>
        {`${pageLabel} / ${formatDigits(604)}`}
      </Text>

      <Pressable
        style={[styles.pagerBtn, pageNumber >= 604 && styles.pagerBtnDisabled]}
        disabled={pageNumber >= 604}
        onPress={() => onGoToPage(pageNumber + 1)}
      >
        <Text style={styles.pagerText}>{t("quran.nextPage")}</Text>
        <ChevronLeft size={16} color={THEME.colors.primary} />
      </Pressable>
    </View>
  );
}

type Props = {
  pageNumber: number;
  startsSurah?: boolean;
  surahTitle: string;
  surahMeta: string;
  showBasmala: boolean;
  basmalaAyah: Ayah | null;
  bodyAyahs: Ayah[];
  allAyahs: Ayah[];
  lines?: MushafLine[];
  effectiveFontSize: number;
  ayahActive: boolean;
  selectedKey: string | null;
  recitingKey: string | null;
  recitingWordKey?: string | null;
  isBookmarked: (surahId: number, num: number) => boolean;
  onAyahPress: (ayah: Ayah) => void;
  onToggleChrome: () => void;
};

export default function MushafBody({
  pageNumber,
  startsSurah,
  surahTitle,
  surahMeta,
  showBasmala,
  basmalaAyah,
  bodyAyahs,
  allAyahs,
  lines,
  effectiveFontSize,
  ayahActive,
  selectedKey,
  recitingKey,
  recitingWordKey,
  isBookmarked,
  onAyahPress,
  onToggleChrome,
}: Props) {
  const [boxSize, setBoxSize] = useState({ width: 0, height: 0 });
  const [shrinkDelta, setShrinkDelta] = useState(0);

  const pageSignature = bodyAyahs.map((a) => ayahKey(a)).join(",");
  useEffect(() => {
    setShrinkDelta(0);
  }, [pageSignature, effectiveFontSize, boxSize.width, boxSize.height]);

  const ayahLookup = useMemo(() => {
    const map = new Map<string, Ayah>();
    for (const a of allAyahs) {
      map.set(`${a.surahId}-${a.number}`, a);
    }
    return map;
  }, [allAyahs]);

  const hasMadinahLines = Array.isArray(lines) && lines.length > 0;
  const isSpecialOpeningPage = pageNumber === 1 || pageNumber === 2;

  // Compute ideal font size for exact 15-line Madinah Mushaf layout
  // Connected Arabic Uthmanic glyphs average ~0.37 * fontSize advance width,
  // so this fills each line cleanly like the printed Madinah Mushaf without wide gaps.
  const madinahFontSize = useMemo(() => {
    if (!hasMadinahLines || boxSize.width <= 0 || boxSize.height <= 0) return 21;
    const headerCount = lines.filter((l) => l.surahHeaderId).length;
    const basmalaCount = lines.filter((l) => l.showBasmala).length;
    const reservedH = headerCount * 42 + basmalaCount * 32 + 12;
    const usableH = Math.max(220, boxSize.height - reservedH);
    const perLineH = usableH / Math.max(lines.length, isSpecialOpeningPage ? 8 : 15);
    const maxByHeight = perLineH / 1.46;

    const widestLineBaseChars = Math.max(
      12,
      ...lines.map((l) =>
        l.words.reduce((acc, w) => {
          const base = w.text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
          return acc + base.length + 0.5;
        }, 0),
      ),
    );
    const usableW = Math.max(220, boxSize.width - 18);
    const maxByWidth = usableW / (widestLineBaseChars * 0.355);

    const computed = Math.min(maxByHeight, maxByWidth, isSpecialOpeningPage ? 28 : 26);
    return Math.max(16, Math.round(computed * 2) / 2);
  }, [boxSize.height, boxSize.width, hasMadinahLines, isSpecialOpeningPage, lines]);

  const isUserZoomed = effectiveFontSize > FONT_SIZE_DEFAULT;
  const autoSize = useMemo(
    () =>
      computeAutoFitFontSize({
        ayahs: bodyAyahs,
        availWidth: boxSize.width,
        availHeight: boxSize.height,
        startsSurah: Boolean(startsSurah),
        showBasmala,
      }),
    [bodyAyahs, boxSize.height, boxSize.width, showBasmala, startsSurah],
  );

  const baseRenderSize = isUserZoomed
    ? effectiveFontSize
    : Math.max(12.5, Math.min(autoSize, effectiveFontSize) - shrinkDelta);
  const lineHeight = Math.round(baseRenderSize * LINE_HEIGHT_RATIO);

  return (
    <View
      style={styles.madinahOuterFrame}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (
          Math.abs(width - boxSize.width) > 2 ||
          Math.abs(height - boxSize.height) > 2
        ) {
          setBoxSize({ width, height });
        }
      }}
    >
      <View style={styles.madinahInnerFrame}>
        {hasMadinahLines && !isUserZoomed ? (
          <Pressable
            style={[
              styles.madinahPageContainer,
              isSpecialOpeningPage && styles.madinahOpeningPage,
            ]}
            onPress={onToggleChrome}
          >
            {lines.map((line) => {
              const headerSurah = line.surahHeaderId
                ? SURAHS.find((s) => s.id === line.surahHeaderId)
                : undefined;
              const isShortLine = isSpecialOpeningPage || line.words.length <= 5;

              return (
                <View
                  key={line.lineNumber}
                  style={
                    isSpecialOpeningPage
                      ? styles.madinahOpeningGroup
                      : [
                          styles.madinahLineSlot,
                          (headerSurah || line.showBasmala) &&
                            styles.madinahHeaderSlot,
                        ]
                  }
                >
                  {headerSurah ? (
                    <View style={styles.madinahSurahCartouche}>
                      <View style={styles.madinahCartoucheDot} />
                      <Text style={styles.madinahSurahTitle}>
                        {formatSurahTitle(headerSurah.name)}
                      </Text>
                      <View style={styles.madinahCartoucheDot} />
                    </View>
                  ) : null}

                  {line.showBasmala ? (
                    <Text
                      style={[
                        styles.madinahBasmala,
                        {
                          fontSize: Math.min(madinahFontSize + 1, 22),
                          lineHeight: Math.round(Math.min(madinahFontSize + 1, 22) * 1.65),
                        },
                      ]}
                    >
                      {BASMALA}
                    </Text>
                  ) : null}

                  <View
                    style={[
                      styles.madinahLineRow,
                      isShortLine && styles.madinahLineCentered,
                    ]}
                  >
                    {line.words.map((word) => {
                      const key = `${word.surahId}-${word.ayahNumber}`;
                      const wordKey =
                        word.position !== undefined
                          ? `${word.surahId}-${word.ayahNumber}-${word.position}`
                          : null;
                      const isSelected = ayahActive && key === selectedKey;
                      const isReciting = key === recitingKey;
                      const isRecitingWord =
                        Boolean(wordKey && recitingWordKey && wordKey === recitingWordKey);
                      const hasBookmark = isBookmarked(word.surahId, word.ayahNumber);
                      const targetAyah = ayahLookup.get(key);

                      if (word.isEndMarker) {
                        const markerNum = word.text.replace(/[^\u0660-\u06690-9]/g, "") || word.text;
                        const badgeSize = Math.max(20, Math.round(madinahFontSize * 1.12));
                        return (
                          <Pressable
                            key={word.id}
                            style={[
                              styles.ayahMedallion,
                              {
                                minWidth: badgeSize,
                                height: badgeSize,
                                borderRadius: badgeSize / 2,
                              },
                              hasBookmark && styles.ayahMedallionBookmarked,
                              isReciting && styles.ayahMedallionReciting,
                              isSelected && styles.selectedAyah,
                            ]}
                            onPress={onToggleChrome}
                            onLongPress={
                              targetAyah ? () => onAyahPress(targetAyah) : undefined
                            }
                          >
                            <Text
                              style={[
                                styles.ayahMedallionText,
                                { fontSize: Math.max(10, Math.round(madinahFontSize * 0.54)) },
                                hasBookmark && styles.ayahMedallionTextBookmarked,
                                isReciting && styles.ayahMedallionTextReciting,
                              ]}
                              numberOfLines={1}
                            >
                              {markerNum}
                            </Text>
                          </Pressable>
                        );
                      }

                      return (
                        <Text
                          key={word.id}
                          numberOfLines={1}
                          style={[
                            styles.madinahWord,
                            {
                              fontSize: madinahFontSize,
                              lineHeight: Math.round(madinahFontSize * 1.48),
                            },
                            isReciting && styles.recitingAyah,
                            isRecitingWord && styles.recitingWord,
                            isSelected && styles.selectedAyah,
                          ]}
                          onPress={onToggleChrome}
                          onLongPress={
                            targetAyah ? () => onAyahPress(targetAyah) : undefined
                          }
                        >
                          {word.text}
                        </Text>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </Pressable>
        ) : (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
            scrollEnabled={isUserZoomed}
          >
            <Pressable
              style={styles.pagePressArea}
              onPress={onToggleChrome}
              onLayout={(e) => {
                if (isUserZoomed || boxSize.height <= 0) return;
                const renderedH = e.nativeEvent.layout.height;
                if (renderedH > boxSize.height - 16 && baseRenderSize > 12.5) {
                  setShrinkDelta((prev) => prev + 0.75);
                }
              }}
            >
              {startsSurah ? (
                <View style={styles.madinahSurahCartouche}>
                  <View style={styles.madinahCartoucheDot} />
                  <Text style={styles.madinahSurahTitle}>{surahTitle}</Text>
                  <View style={styles.madinahCartoucheDot} />
                </View>
              ) : null}

              {showBasmala ? (
                <View style={styles.basmalaBox}>
                  <Text
                    style={[
                      styles.basmalaText,
                      {
                        fontSize: Math.min(Math.max(baseRenderSize, 18), 24),
                        lineHeight: Math.round(
                          Math.min(Math.max(baseRenderSize, 18), 24) * 1.75,
                        ),
                      },
                      basmalaAyah &&
                        ayahActive &&
                        ayahKey(basmalaAyah) === selectedKey &&
                        styles.selectedAyah,
                    ]}
                    onPress={onToggleChrome}
                    onLongPress={
                      basmalaAyah ? () => onAyahPress(basmalaAyah) : undefined
                    }
                  >
                    {BASMALA}
                    {basmalaAyah ? (
                      <Text style={styles.marker}>
                        {` ${formatAyahMarker(basmalaAyah.number)}`}
                      </Text>
                    ) : null}
                  </Text>
                </View>
              ) : null}

              <Text
                style={[
                  styles.mushaf,
                  {
                    fontSize: baseRenderSize,
                    lineHeight,
                  },
                ]}
              >
                {"\u200F"}
                {bodyAyahs.map((ayah) => {
                  const key = ayahKey(ayah);
                  const isSelected = ayahActive && key === selectedKey;
                  const isReciting = key === recitingKey;
                  const hasBookmark = isBookmarked(ayah.surahId, ayah.number);

                  return (
                    <Text key={key}>
                      <Text
                        style={[
                          isReciting && styles.recitingAyah,
                          isSelected && styles.selectedAyah,
                        ]}
                        onPress={onToggleChrome}
                        onLongPress={() => onAyahPress(ayah)}
                      >
                        {sanitizeUthmanicText(ayah.text)}{" "}
                        <Text
                          style={[
                            styles.marker,
                            { fontSize: Math.max(baseRenderSize - 1, 13) },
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
            </Pressable>
          </ScrollView>
        )}
      </View>
    </View>
  );
}
