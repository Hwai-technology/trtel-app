import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { BookMarked, ChevronLeft, ChevronRight, Search } from "lucide-react-native";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import ContentSourceBadge from "@/shared/ui/ContentSourceBadge";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import {
  HADITH_BOOKS,
  searchDorarHadith,
  type DorarHadithResult,
} from "@/services/hadithApi";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function SunnahBooksScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, isRTL, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();
  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight;

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [dorarResults, setDorarResults] = useState<DorarHadithResult[]>([]);
  const [dorarSearched, setDorarSearched] = useState(false);
  const [dorarError, setDorarError] = useState(false);

  const handleDorarSearch = async () => {
    const q = query.trim();
    if (!q || searching) return;
    setSearching(true);
    setDorarError(false);
    setDorarSearched(true);
    try {
      const items = await searchDorarHadith(q);
      setDorarResults(items);
    } catch {
      setDorarResults([]);
      setDorarError(true);
    } finally {
      setSearching(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("sunnah.title")}
        subtitle={t("sunnah.subtitle")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <View style={styles.dorarCard}>
          <Text style={[styles.dorarTitle, { textAlign, writingDirection }]}>
            {t("sunnah.dorarTitle")}
          </Text>

          <AppInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("sunnah.dorarPlaceholder")}
            icon={<Search size={18} color={THEME.colors.textSecondary} />}
          />

          <AppButton
            title={searching ? t("sunnah.dorarSearching") : t("sunnah.dorarSearchBtn")}
            size="medium"
            onPress={() => void handleDorarSearch()}
            loading={searching}
            disabled={!query.trim() || searching}
          />

          {searching ? (
            <ActivityIndicator color={THEME.colors.primary} />
          ) : dorarError ? (
            <Text style={[styles.emptyText, { textAlign, writingDirection }]}>
              {t("sunnah.dorarError")}
            </Text>
          ) : dorarSearched && dorarResults.length === 0 ? (
            <Text style={[styles.emptyText, { textAlign, writingDirection }]}>
              {t("sunnah.dorarNoResults")}
            </Text>
          ) : dorarResults.length > 0 ? (
            <View style={styles.resultsList}>
              {dorarResults.map((item) => (
                <View key={item.id} style={styles.resultBox}>
                  <Text style={styles.resultText}>{item.text}</Text>
                </View>
              ))}
              <ContentSourceBadge
                label={t("sources.sourceLabel")}
                sourceName="Dorar.net · HadeethEnc.com"
                url="https://hadeethenc.com"
                note={t("sources.dorarInlineNote")}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {t("sunnah.booksSectionTitle")}
          </Text>

          <View style={styles.booksList}>
            {HADITH_BOOKS.map((book) => (
              <Pressable
                key={book.id}
                style={[styles.bookCard, { flexDirection: rowDirection }]}
                onPress={() => router.push(`/sunnah/${book.id}` as Href)}
              >
                <View style={[styles.bookLeft, { flexDirection: rowDirection }]}>
                  <View style={[styles.iconBox, { backgroundColor: book.tint }]}>
                    <BookMarked size={20} color={book.color} />
                  </View>
                  <View style={[styles.bookTexts, { alignItems: alignStart }]}>
                    <Text
                      style={[styles.bookTitle, { textAlign, writingDirection }]}
                    >
                      {t(book.titleKey)}
                    </Text>
                    <Text
                      style={[styles.bookSub, { textAlign, writingDirection }]}
                      numberOfLines={1}
                    >
                      {t(book.subtitleKey)}
                    </Text>
                  </View>
                </View>

                <ChevronIcon size={18} color={THEME.colors.textSecondary} />
              </Pressable>
            ))}
          </View>

          <ContentSourceBadge
            label={t("sources.sourceLabel")}
            sourceName="HadeethEnc.com"
            url="https://hadeethenc.com"
            note={t("sources.hadithInlineNote")}
          />
          <ContentSourceBadge
            label={t("sources.booksInlineLabel")}
            sourceName="IslamHouse.com"
            url="https://islamhouse.com"
            note={t("sources.booksInlineNote")}
          />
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
    paddingTop: THEME.spacing.lg,
    gap: THEME.spacing.xl,
  },
  dorarCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.gold,
    padding: THEME.spacing.lg,
    gap: 12,
    ...THEME.shadows.small,
  },
  dorarTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.primary,
  },
  resultsList: {
    gap: 10,
    marginTop: 4,
  },
  resultBox: {
    backgroundColor: "#FBF9F2",
    borderRadius: THEME.radius.sm,
    borderWidth: 1,
    borderColor: "#E8DFC5",
    padding: 12,
  },
  resultText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 24,
    color: THEME.colors.text,
    textAlign: "right",
    writingDirection: "rtl",
  },
  emptyText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
  },
  booksList: {
    gap: 10,
  },
  bookCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    paddingHorizontal: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    ...THEME.shadows.small,
  },
  bookLeft: {
    flex: 1,
    alignItems: "center",
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  bookTexts: {
    flex: 1,
    gap: 2,
  },
  bookTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
  },
  bookSub: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
});
