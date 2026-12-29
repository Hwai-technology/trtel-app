import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import ContentSourceBadge from "@/shared/ui/ContentSourceBadge";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import {
  fetchHadithSection,
  getHadithBook,
  type HadithItem,
} from "@/services/hadithApi";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function HadithBookReaderScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const { t, locale, formatDigits, rowDirection, textAlign, writingDirection } =
    useTranslation();

  const book = getHadithBook(bookId);
  const [section, setSection] = useState(1);
  const [sectionTitle, setSectionTitle] = useState("");
  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadSection = useCallback(async () => {
    if (!book) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetchHadithSection(book.id, section, locale);
      setSectionTitle(res.sectionTitle);
      setHadiths(res.hadiths);
    } catch {
      setError(true);
      setHadiths([]);
    } finally {
      setLoading(false);
    }
  }, [book, locale, section]);

  useEffect(() => {
    void loadSection();
  }, [loadSection]);

  if (!book) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <AppBar title={t("sunnah.title")} logo={logo} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t(book.titleKey)}
        subtitle={
          sectionTitle ||
          t("sunnah.sectionLabel", { num: formatDigits(section) })
        }
        logo={logo}
      />

      {book.totalSections > 1 ? (
        <View style={[styles.chapterBar, contentContainer, { flexDirection: rowDirection }]}>
          <Pressable
            style={[styles.navBtn, section <= 1 && styles.navBtnDisabled]}
            disabled={section <= 1}
            onPress={() => setSection((s) => Math.max(1, s - 1))}
          >
            <ChevronRight size={16} color={THEME.colors.primary} />
            <Text style={styles.navBtnText}>{t("sunnah.prevChapter")}</Text>
          </Pressable>

          <Text style={styles.chapterIndicator}>
            {`${formatDigits(section)} / ${formatDigits(book.totalSections)}`}
          </Text>

          <Pressable
            style={[
              styles.navBtn,
              section >= book.totalSections && styles.navBtnDisabled,
            ]}
            disabled={section >= book.totalSections}
            onPress={() =>
              setSection((s) => Math.min(book.totalSections, s + 1))
            }
          >
            <Text style={styles.navBtnText}>{t("sunnah.nextChapter")}</Text>
            <ChevronLeft size={16} color={THEME.colors.primary} />
          </Pressable>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.centerText}>{t("sunnah.loadingBook")}</Text>
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <Text style={styles.centerText}>{t("sunnah.bookLoadError")}</Text>
          <View style={{ width: 180 }}>
            <AppButton
              title={t("common.retry")}
              size="medium"
              onPress={() => void loadSection()}
            />
          </View>
        </View>
      ) : (
        <FlatList
          data={hadiths}
          keyExtractor={(item, idx) => `${book.id}-${section}-${item.number}-${idx}`}
          renderItem={({ item }) => (
            <View style={styles.hadithCard}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {t("sunnah.hadithNumber", { num: formatDigits(item.number) })}
                </Text>
              </View>
              <Text style={[styles.hadithText, { textAlign, writingDirection }]}>
                {item.text}
              </Text>
            </View>
          )}
          ListFooterComponent={
            <View style={{ marginTop: 14 }}>
              <ContentSourceBadge
                label={t("sources.sourceLabel")}
                sourceName="HadeethEnc.com"
                url="https://hadeethenc.com"
                note={t("sources.hadithInlineNote")}
              />
            </View>
          }
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            contentContainer,
            { paddingBottom: insets.bottom + 28 },
          ]}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  chapterBar: {
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: THEME.radius.sm,
    backgroundColor: "#E5F1ED",
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  navBtnText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  chapterIndicator: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  centerBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },
  centerText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  listContent: {
    paddingTop: 10,
  },
  hadithCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    padding: 16,
    gap: 10,
    ...THEME.shadows.small,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radius.full,
    backgroundColor: "#FBF1D9",
  },
  badgeText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: "#8A5A24",
  },
  hadithText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 15,
    lineHeight: 28,
    color: THEME.colors.text,
  },
});
