import { View, Text, Pressable, StyleSheet } from "react-native";
import { Bookmark as BookmarkIcon, ArrowLeft } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import { formatRelativeDate } from "../../../utils/date";
import type { Bookmark } from "../../../context/BookmarksContext";
import AppCardMenu from "../../ui/AppCardMenu";

import { styles } from "./styles";

const BROWN = "#8A5A24";

type BookmarkCardProps = {
  bookmark: Bookmark;
  isLast: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onRemove: () => void;
  onOpen: () => void;
};

export default function BookmarkCard({
  bookmark,
  isLast,
  menuOpen,
  onToggleMenu,
  onRemove,
  onOpen,
}: BookmarkCardProps) {
  const { t, formatDigits, locale } = useTranslation();
  const hasHizb = bookmark.hizb !== undefined && bookmark.quarter !== undefined;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBox}>
            <BookmarkIcon size={18} color={BROWN} fill={BROWN} />
          </View>

          <View style={styles.titles}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>
                {t("quran.surahPrefix", { name: bookmark.surahName })}
              </Text>

              {isLast && (
                <View style={styles.lastChip}>
                  <Text style={styles.lastChipText}>
                    {t("quran.lastPositionChip")}
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.subtitle}>
              {formatRelativeDate(bookmark.createdAt, locale)}
            </Text>
          </View>
        </View>

        <AppCardMenu
          open={menuOpen}
          onToggle={onToggleMenu}
          items={[
            { label: t("quran.removeBookmark"), onPress: onRemove, danger: true },
          ]}
        />
      </View>

      <View style={styles.quote}>
        <Text style={styles.verse} numberOfLines={3}>
          {`«${bookmark.ayahText}»`}
        </Text>
      </View>

      <View style={styles.chips}>
        <Text style={styles.chip}>
          {t("quran.ayahPrefix", { number: formatDigits(bookmark.ayahNumber) })}
        </Text>
        <View style={styles.dot} />
        <Text style={styles.chip}>
          {t("quran.pagePrefix", { page: formatDigits(bookmark.page) })}
        </Text>
        <View style={styles.dot} />
        <Text style={styles.chip}>
          {t("quran.juzLabel", { juz: formatDigits(bookmark.juz) })}
        </Text>
      </View>

      <View style={styles.footer}>
        {isLast ? (
          <Pressable style={styles.resumeButton} onPress={onOpen}>
            <ArrowLeft size={14} color="#FFFFFF" />
            <Text style={styles.resumeText}>{t("quran.resumeReading")}</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.goLink} onPress={onOpen}>
            <ArrowLeft size={14} color={THEME.colors.primary} />
            <Text style={styles.goText}>{t("quran.goToPosition")}</Text>
          </Pressable>
        )}

        {hasHizb && (
          <Text style={styles.hizb}>
            {t("quran.hizbQuarter", {
              hizb: formatDigits(bookmark.hizb!),
              quarter: formatDigits(bookmark.quarter!),
            })}
          </Text>
        )}
      </View>
    </View>
  );
}
