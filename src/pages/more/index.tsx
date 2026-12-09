import { Image, Pressable, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { ChevronLeft, Volume2 } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { useNotes } from "@/context/NotesContext";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/components/ui/AppBar";

import {
  buildMoreMenuGroups,
  HERO_BG,
  TAB_BAR_HEIGHT,
  type MoreMenuItem,
} from "./helpers";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function MorePage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { nextPrayer, location, isPlayingAdhan, playAdhan, stopAdhan } =
    usePrayerTimes();
  const { bookmarks } = useBookmarks();
  const { savedVerses } = useSavedVerses();
  const { notes } = useNotes();

  const go = (path: string) => router.push(path as Href);
  const { worshipItems, libraryItems, adminItems } = buildMoreMenuGroups({
    nextPrayer,
    city: location.city,
    bookmarksCount: bookmarks.length,
    savedCount: savedVerses.length,
    notesCount: notes.length,
  });

  const renderGroup = (title: string, items: MoreMenuItem[]) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.id}
              style={[styles.row, idx > 0 && styles.rowBorder]}
              onPress={() => go(item.href)}
            >
              <View style={styles.rowRight}>
                <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
                  <Icon size={18} color={item.color} />
                </View>
                <View style={styles.rowTexts}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSubtitle} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
              </View>

              <View style={styles.rowLeft}>
                {item.badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                ) : null}
                <ChevronLeft size={18} color={THEME.colors.textSecondary} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar title="المزيد" subtitle="الأذان والخدمات والإعدادات" logo={logo} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + THEME.spacing.xxl },
        ]}
      >
        <Pressable
          style={styles.adhanBanner}
          onPress={() => go("/prayer-times")}
        >
          <View style={styles.adhanTop}>
            <View style={styles.adhanTexts}>
              <Text style={styles.adhanTag}>أوقات الصلاة والأذان</Text>
              <Text style={styles.adhanNext}>
                {nextPrayer
                  ? `${nextPrayer.arabicName} · ${nextPrayer.time12}`
                  : location.city}
              </Text>
              <Text style={styles.adhanCountdown}>
                {nextPrayer
                  ? `متبقي ${nextPrayer.countdownText} · ${location.city}`
                  : "اضغط لعرض مواقيت الصلاة اليوم"}
              </Text>
            </View>

            <Pressable
              style={[
                styles.adhanPlayBtn,
                isPlayingAdhan && styles.adhanPlayBtnActive,
              ]}
              onPress={() => (isPlayingAdhan ? stopAdhan() : void playAdhan())}
            >
              <Volume2 size={18} color={isPlayingAdhan ? "#FFFFFF" : HERO_BG} />
            </Pressable>
          </View>
        </Pressable>

        {renderGroup("العبادات والأذان", worshipItems)}
        {renderGroup("مكتبتي والأنشطة", libraryItems)}
        {renderGroup("الإدارة والإشراف", adminItems)}
      </ScrollView>
    </SafeAreaView>
  );
}
