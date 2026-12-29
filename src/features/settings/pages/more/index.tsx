import { useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Switch, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Fingerprint,
  Globe,
  HelpCircle,
  Info,
  LogIn,
  LogOut,
  User,
  UserPlus,
  Volume2,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { useBookmarks } from "@/context/BookmarksContext";
import { useSavedVerses } from "@/context/SavedVersesContext";
import { useNotes } from "@/context/NotesContext";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import {
  authenticateWithBiometrics,
  getBiometricCapabilities,
} from "@/services/biometricService";
import { syncAllUserDataToMongoAtlas } from "@/services/cloud";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/shared/ui/AppBar";
import DevModeCard from "@/features/settings/components/DevModeCard";

import {
  buildMoreMenuGroups,
  HERO_BG,
  TAB_BAR_HEIGHT,
  type MoreMenuItem,
} from "./helpers";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function MorePage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const {
    locale,
    setLocale,
    t,
    formatDigits,
    isRTL,
    rowDirection,
    alignStart,
    textAlign,
    writingDirection,
  } = useTranslation();
  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight;
  const {
    user,
    token,
    isAuthenticated,
    isGuest,
    isAdmin,
    logout,
    exitGuestMode,
    biometricEnabled,
    enableBiometrics,
    disableBiometrics,
  } = useAuth();
  const { nextPrayer, location, isPlayingAdhan, playAdhan, stopAdhan } =
    usePrayerTimes();
  const { bookmarks } = useBookmarks();
  const { savedVerses } = useSavedVerses();
  const { notes } = useNotes();
  const { favoriteReciterIds, favoriteSurahIds, downloads } = useQuranAudio();
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [cloudMessageKey, setCloudMessageKey] = useState<TranslationKey | null>(
    null,
  );
  const [cloudMessageError, setCloudMessageError] = useState(false);
  const [biometricMsgKey, setBiometricMsgKey] = useState<TranslationKey | null>(
    null,
  );

  const handleToggleBiometric = async (next: boolean) => {
    setBiometricMsgKey(null);
    if (!next) {
      disableBiometrics();
      setBiometricMsgKey("biometric.disabled");
      return;
    }
    const caps = await getBiometricCapabilities();
    if (!caps.available) {
      setBiometricMsgKey("biometric.notSupported");
      return;
    }
    const ok = await authenticateWithBiometrics(
      t("biometric.promptTitle"),
      t("common.cancel"),
    );
    if (ok) {
      enableBiometrics();
      setBiometricMsgKey("biometric.enabled");
    } else {
      setBiometricMsgKey("biometric.failed");
    }
  };

  const handleCloudSync = async () => {
    if (syncingCloud) return;
    setSyncingCloud(true);
    setCloudMessageKey("cloud.syncing");
    setCloudMessageError(false);

    const res = await syncAllUserDataToMongoAtlas(
      {
        bookmarks,
        notes,
        savedVerses,
        favorites: {
          reciterIds: favoriteReciterIds,
          surahIds: favoriteSurahIds,
        },
        downloadsMeta: Object.values(downloads).map((d) => ({
          key: d.key,
          reciterId: d.reciterId,
          moshafId: d.moshafId,
          surahId: d.surahId,
          downloadedAt: d.downloadedAt,
        })),
      },
      token ?? undefined,
    );

    setSyncingCloud(false);
    if (res.ok) {
      setCloudMessageKey("cloud.synced");
      setCloudMessageError(false);
    } else {
      setCloudMessageKey(res.errorKey ?? "cloud.syncFailed");
      setCloudMessageError(true);
    }
  };

  const go = (path: string) => router.push(path as Href);
  const { worshipItems, libraryItems, adminItems } = buildMoreMenuGroups({
    nextPrayer,
    city: location.city,
    bookmarksCount: bookmarks.length,
    savedCount: savedVerses.length,
    notesCount: notes.length,
    t,
    formatDigits,
  });

  const renderGroup = (title: string, items: MoreMenuItem[]) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
        {title}
      </Text>
      <View style={styles.card}>
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.id}
              style={[
                styles.row,
                { flexDirection: rowDirection },
                idx > 0 && styles.rowBorder,
              ]}
              onPress={() => go(item.href)}
            >
              <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
                  <Icon size={18} color={item.color} />
                </View>
                <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                  <Text
                    style={[styles.rowTitle, { textAlign, writingDirection }]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                    numberOfLines={1}
                  >
                    {item.subtitle}
                  </Text>
                </View>
              </View>

              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                {item.badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                ) : null}
                <ChevronIcon size={18} color={THEME.colors.textSecondary} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar title={t("more.title")} subtitle={t("more.subtitle")} logo={logo} />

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
          <View style={[styles.adhanTop, { flexDirection: rowDirection }]}>
            <View style={[styles.adhanTexts, { alignItems: alignStart }]}>
              <Text style={[styles.adhanTag, { textAlign, writingDirection }]}>
                {t("more.adhanBannerTag")}
              </Text>
              <Text style={[styles.adhanNext, { textAlign, writingDirection }]}>
                {nextPrayer
                  ? `${t(`prayer.${nextPrayer.id.toLowerCase()}` as TranslationKey)} · ${nextPrayer.time12}`
                  : location.city}
              </Text>
              <Text
                style={[styles.adhanCountdown, { textAlign, writingDirection }]}
              >
                {nextPrayer
                  ? t("more.adhanBannerRemaining", {
                      countdown: nextPrayer.countdownText,
                      city: location.city,
                    })
                  : t("more.adhanBannerFallback")}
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

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {t("common.language")}
          </Text>
          <View style={styles.card}>
            <View
              style={[
                styles.row,
                { flexDirection: rowDirection, justifyContent: "space-between" },
              ]}
            >
              <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                <View style={[styles.iconBox, { backgroundColor: "#E3F2ED" }]}>
                  <Globe size={18} color={THEME.colors.primary} />
                </View>
                <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                  <Text
                    style={[styles.rowTitle, { textAlign, writingDirection }]}
                  >
                    {t("more.languageTitle")}
                  </Text>
                  <Text
                    style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                    numberOfLines={1}
                  >
                    {t("more.languageSubtitle")}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 6 }}>
                <Pressable
                  onPress={() => setLocale("ar")}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 8,
                    backgroundColor:
                      locale === "ar" ? THEME.colors.primary : "#ECE9DF",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: THEME.typography.fontFamily.bold,
                      fontSize: 12,
                      color: locale === "ar" ? "#FFFFFF" : THEME.colors.text,
                    }}
                  >
                    {t("common.arabic")}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setLocale("en")}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 8,
                    backgroundColor:
                      locale === "en" ? THEME.colors.primary : "#ECE9DF",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: THEME.typography.fontFamily.bold,
                      fontSize: 12,
                      color: locale === "en" ? "#FFFFFF" : THEME.colors.text,
                    }}
                  >
                    {t("common.english")}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        {isAuthenticated ? (
          <>
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
                {t("biometric.sectionTitle")}
              </Text>
              <View style={styles.card}>
                <View
                  style={[
                    styles.row,
                    { flexDirection: rowDirection, justifyContent: "space-between" },
                  ]}
                >
                  <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                    <View style={[styles.iconBox, { backgroundColor: "#E3F2ED" }]}>
                      <Fingerprint size={18} color={THEME.colors.primary} />
                    </View>
                    <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                      <Text
                        style={[styles.rowTitle, { textAlign, writingDirection }]}
                      >
                        {t("biometric.cardTitle")}
                      </Text>
                      <Text
                        style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                        numberOfLines={2}
                      >
                        {t("biometric.cardSubtitle")}
                      </Text>
                    </View>
                  </View>

                  <Switch
                    value={biometricEnabled}
                    onValueChange={(v) => void handleToggleBiometric(v)}
                    trackColor={{ false: "#D9D6CC", true: THEME.colors.primary }}
                  />
                </View>

                {biometricMsgKey ? (
                  <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
                    <Text
                      style={{
                        fontFamily: THEME.typography.fontFamily.medium,
                        fontSize: 12,
                        textAlign,
                        writingDirection,
                        color: THEME.colors.primary,
                      }}
                    >
                      {t(biometricMsgKey)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
                {t("cloud.sectionTitle")}
              </Text>
              <View style={styles.card}>
                <View
                  style={[
                    styles.row,
                    { flexDirection: rowDirection, justifyContent: "space-between" },
                  ]}
                >
                  <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                    <View style={[styles.iconBox, { backgroundColor: "#DFF0F6" }]}>
                      <CloudUpload size={18} color="#1E5F74" />
                    </View>
                    <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                      <Text
                        style={[styles.rowTitle, { textAlign, writingDirection }]}
                      >
                        {t("cloud.cardTitle")}
                      </Text>
                      <Text
                        style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                        numberOfLines={2}
                      >
                        {t("cloud.cardSubtitle")}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => void handleCloudSync()}
                    disabled={syncingCloud}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 7,
                      borderRadius: 10,
                      backgroundColor: THEME.colors.primary,
                      opacity: syncingCloud ? 0.6 : 1,
                    }}
                  >
                    {syncingCloud ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text
                        style={{
                          fontFamily: THEME.typography.fontFamily.bold,
                          fontSize: 12,
                          color: "#FFFFFF",
                        }}
                      >
                        {t("cloud.syncNow")}
                      </Text>
                    )}
                  </Pressable>
                </View>

                {cloudMessageKey ? (
                  <View
                    style={{
                      paddingHorizontal: 14,
                      paddingBottom: 12,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: THEME.typography.fontFamily.medium,
                        fontSize: 12,
                        textAlign,
                        writingDirection,
                        color: cloudMessageError
                          ? THEME.colors.errorText
                          : THEME.colors.primary,
                      }}
                    >
                      {t(cloudMessageKey)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {t("knowledge.pageTitle")}
          </Text>
          <View style={styles.card}>
            <Pressable
              style={[
                styles.row,
                { flexDirection: rowDirection, justifyContent: "space-between" },
              ]}
              onPress={() => go("/daily-question")}
            >
              <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                <View style={[styles.iconBox, { backgroundColor: "#E3F2ED" }]}>
                  <HelpCircle size={18} color={THEME.colors.primary} />
                </View>
                <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                  <Text
                    style={[styles.rowTitle, { textAlign, writingDirection }]}
                  >
                    {t("knowledge.pageTitle")}
                  </Text>
                  <Text
                    style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                    numberOfLines={1}
                  >
                    {t("knowledge.pageSubtitle")}
                  </Text>
                </View>
              </View>
              <ChevronIcon size={18} color={THEME.colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        {renderGroup(t("more.worshipGroup"), worshipItems)}
        {renderGroup(t("more.libraryGroup"), libraryItems)}
        {isAdmin ? renderGroup(t("more.adminGroup"), adminItems) : null}

        <DevModeCard />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {t("about.title")}
          </Text>
          <View style={styles.card}>
            <Pressable
              style={[
                styles.row,
                { flexDirection: rowDirection, justifyContent: "space-between" },
              ]}
              onPress={() => go("/about")}
            >
              <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                <View style={[styles.iconBox, { backgroundColor: "#FBF1D9" }]}>
                  <Info size={18} color="#9A6B2F" />
                </View>
                <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                  <Text
                    style={[styles.rowTitle, { textAlign, writingDirection }]}
                  >
                    {t("about.menuTitle")}
                  </Text>
                  <Text
                    style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                    numberOfLines={1}
                  >
                    {t("about.menuSubtitle")}
                  </Text>
                </View>
              </View>
              <ChevronIcon size={18} color={THEME.colors.textSecondary} />
            </Pressable>
          </View>
        </View>

        {isGuest ? (
          <View style={styles.section}>
            <View
              style={[
                styles.card,
                {
                  padding: 16,
                  gap: 12,
                  borderColor: "#CBE3DA",
                  backgroundColor: "#F6FBF9",
                },
              ]}
            >
              <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                <View style={[styles.iconBox, { backgroundColor: "#E3F2ED" }]}>
                  <User size={18} color={THEME.colors.primary} />
                </View>
                <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                  <Text
                    style={[styles.rowTitle, { textAlign, writingDirection }]}
                  >
                    {t("auth.guestBannerTitle")}
                  </Text>
                  <Text
                    style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                  >
                    {t("auth.guestBannerSubtitle")}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: rowDirection, gap: 10 }}>
                <Pressable
                  onPress={() => exitGuestMode("register")}
                  style={{
                    flex: 1,
                    flexDirection: rowDirection,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingVertical: 11,
                    paddingHorizontal: 12,
                    borderRadius: 10,
                    backgroundColor: THEME.colors.primary,
                  }}
                >
                  <UserPlus size={15} color="#FFFFFF" />
                  <Text
                    style={{
                      fontFamily: THEME.typography.fontFamily.bold,
                      fontSize: 12.5,
                      lineHeight: 20,
                      color: "#FFFFFF",
                    }}
                  >
                    {t("auth.registerButton")}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => exitGuestMode("login")}
                  style={{
                    flex: 1,
                    flexDirection: rowDirection,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingVertical: 11,
                    paddingHorizontal: 12,
                    borderRadius: 10,
                    backgroundColor: "#FFFFFF",
                    borderWidth: 1,
                    borderColor: "#CBE3DA",
                  }}
                >
                  <LogIn size={15} color={THEME.colors.primary} />
                  <Text
                    style={{
                      fontFamily: THEME.typography.fontFamily.bold,
                      fontSize: 12.5,
                      lineHeight: 20,
                      color: THEME.colors.primary,
                    }}
                  >
                    {t("auth.loginButton")}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {user ? (
          <View style={styles.section}>
            <View style={styles.card}>
              <View
                style={[
                  styles.row,
                  { flexDirection: rowDirection, justifyContent: "space-between" },
                ]}
              >
                <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
                  <View style={[styles.iconBox, { backgroundColor: "#E3F2ED" }]}>
                    <User size={18} color={THEME.colors.primary} />
                  </View>
                  <View style={[styles.rowTexts, { alignItems: alignStart }]}>
                    <Text
                      style={[styles.rowTitle, { textAlign, writingDirection }]}
                    >
                      {user.name}
                    </Text>
                    <Text
                      style={[styles.rowSubtitle, { textAlign, writingDirection }]}
                      numberOfLines={1}
                    >
                      {`${user.email} · ${
                        user.role === "admin"
                          ? t("auth.roleAdmin")
                          : user.role === "teacher"
                            ? t("auth.roleTeacher")
                            : t("auth.roleStudent")
                      }`}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => void logout()}
                  style={{
                    flexDirection: rowDirection,
                    alignItems: "center",
                    gap: 5,
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                    borderRadius: 10,
                    backgroundColor: "#FDECEC",
                  }}
                >
                  <LogOut size={14} color="#C0392B" />
                  <Text
                    style={{
                      fontFamily: THEME.typography.fontFamily.bold,
                      fontSize: 12,
                      color: "#C0392B",
                    }}
                  >
                    {t("auth.logoutButton")}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
