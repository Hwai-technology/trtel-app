import { Pressable, ScrollView, Text, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { BASMALA, type Ayah } from "@/constants/mushaf";
import { toArabicDigits } from "@/utils/arabic";

import { ayahKey, formatAyahMarker, LINE_HEIGHT_RATIO } from "./helpers";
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
  return (
    <View style={styles.pagerRow}>
      <Pressable
        style={[styles.pagerBtn, pageNumber <= 1 && styles.pagerBtnDisabled]}
        disabled={pageNumber <= 1}
        onPress={() => onGoToPage(pageNumber - 1)}
      >
        <ChevronRight size={16} color={THEME.colors.primary} />
        <Text style={styles.pagerText}>السابقة</Text>
      </Pressable>

      <Text style={styles.pagerCenter}>
        {`${pageLabel} / ${toArabicDigits(604)}`}
      </Text>

      <Pressable
        style={[styles.pagerBtn, pageNumber >= 604 && styles.pagerBtnDisabled]}
        disabled={pageNumber >= 604}
        onPress={() => onGoToPage(pageNumber + 1)}
      >
        <Text style={styles.pagerText}>التالية</Text>
        <ChevronLeft size={16} color={THEME.colors.primary} />
      </Pressable>
    </View>
  );
}

type Props = {
  startsSurah?: boolean;
  surahTitle: string;
  surahMeta: string;
  showBasmala: boolean;
  basmalaAyah: Ayah | null;
  bodyAyahs: Ayah[];
  effectiveFontSize: number;
  ayahActive: boolean;
  selectedKey: string | null;
  isBookmarked: (surahId: number, num: number) => boolean;
  onAyahPress: (ayah: Ayah) => void;
};

export default function MushafBody({
  startsSurah,
  surahTitle,
  surahMeta,
  showBasmala,
  basmalaAyah,
  bodyAyahs,
  effectiveFontSize,
  ayahActive,
  selectedKey,
  isBookmarked,
  onAyahPress,
}: Props) {
  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
    >
      {startsSurah ? (
        <View style={styles.surahBanner}>
          <Text style={styles.surahBannerTitle}>{surahTitle}</Text>
          <Text style={styles.surahBannerMeta}>{surahMeta}</Text>
        </View>
      ) : null}

      {showBasmala ? (
        <View style={styles.basmalaBox}>
          <Text
            style={[
              styles.basmalaText,
              {
                fontSize: Math.max(effectiveFontSize, 22),
                lineHeight: Math.round(Math.max(effectiveFontSize, 22) * 2),
              },
              basmalaAyah &&
                ayahActive &&
                ayahKey(basmalaAyah) === selectedKey &&
                styles.selectedAyah,
            ]}
            onPress={basmalaAyah ? () => onAyahPress(basmalaAyah) : undefined}
          >
            {BASMALA}
            {basmalaAyah ? (
              <Text style={styles.marker}>
                {` ${formatAyahMarker(basmalaAyah.number)}`}
              </Text>
            ) : null}
          </Text>
          <View style={styles.basmalaDivider} />
        </View>
      ) : null}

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
                onPress={() => onAyahPress(ayah)}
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
  );
}
