import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Heart, RefreshCw, Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useQuranAudio } from "@/context/QuranAudioContext";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/i18n";
import {
  getReciterMoshafs,
  matchesRiwayahFilter,
  type RiwayahFilter,
} from "@/services/recitersApi";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/shared/ui/AppBar";
import AppFilterTabs from "@/shared/ui/AppFilterTabs";
import AppChipTabs from "@/shared/ui/AppChipTabs";
import AppInput from "@/shared/ui/AppInput";

import {
  filterRecitersList,
  type MainTab,
  type ReciterFilter,
} from "./helpers";
import MiniPlayer from "./MiniPlayer";
import ReciterSurahsView from "./ReciterSurahsView";
import {
  DownloadsList,
  SavedRecordingsList,
} from "./SavedAndDownloadsLists";
import { styles } from "./styles";

const logo = (
  <Image
    source={require("../../../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

const RIWAYAH_KEYS: { key: TranslationKey; value: RiwayahFilter }[] = [
  { key: "reciters.riwayahAll", value: "all" },
  { key: "reciters.riwayahHafs", value: "hafs" },
  { key: "reciters.riwayahWarsh", value: "warsh" },
  { key: "reciters.riwayahQaloon", value: "qaloon" },
  { key: "reciters.riwayahMujawwad", value: "mujawwad" },
  { key: "reciters.riwayahMuallim", value: "muallim" },
  { key: "reciters.riwayahOther", value: "other" },
];

export default function RecitersPage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits } = useTranslation();
  const params = useLocalSearchParams<{ tab?: string; filter?: string }>();

  const {
    reciters,
    loadingReciters,
    favoriteReciterIds,
    downloads,
    currentTrack,
    isPlaying,
    isBuffering,
    error,
    clearError,
    refreshReciters,
    toggleFavoriteReciter,
    isFavoriteReciter,
    togglePlayPause,
    stopAudio,
  } = useQuranAudio();

  const [activeTab, setActiveTab] = useState<MainTab>("reciters");
  const [reciterFilter, setReciterFilter] = useState<ReciterFilter>("all");
  const [riwayahFilter, setRiwayahFilter] = useState<RiwayahFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedReciterId, setSelectedReciterId] = useState<number | null>(
    null,
  );
  const [selectedInitialMoshafId, setSelectedInitialMoshafId] = useState<
    number | undefined
  >(undefined);

  // Derive live reciter & moshaf from canonical catalog so async refreshes never leave stale snapshots
  const selectedReciter = useMemo(
    () =>
      selectedReciterId !== null
        ? reciters.find((r) => r.id === selectedReciterId) ?? null
        : null,
    [reciters, selectedReciterId],
  );
  const selectedInitialMoshaf = useMemo(() => {
    if (!selectedReciter || selectedInitialMoshafId === undefined) return undefined;
    return getReciterMoshafs(selectedReciter).find(
      (m) => m.id === selectedInitialMoshafId,
    );
  }, [selectedInitialMoshafId, selectedReciter]);

  useEffect(() => {
    if (
      params.tab === "reciters" ||
      params.tab === "saved" ||
      params.tab === "downloads"
    ) {
      setActiveTab(params.tab);
    }
    if (params.filter === "favorites" || params.filter === "all") {
      setReciterFilter(params.filter);
    }
  }, [params.filter, params.tab]);

  const mainTabs = useMemo(
    () => [
      { label: t("reciters.tabReciters"), value: "reciters" },
      { label: t("reciters.tabSaved"), value: "saved" },
      { label: t("reciters.tabDownloads"), value: "downloads" },
    ],
    [t],
  );

  const filteredReciters = useMemo(
    () =>
      filterRecitersList(
        reciters,
        reciterFilter,
        favoriteReciterIds,
        query,
        riwayahFilter,
      ),
    [favoriteReciterIds, query, reciterFilter, reciters, riwayahFilter],
  );
  const downloadsList = useMemo(
    () =>
      Object.values(downloads).sort((a, b) => b.downloadedAt - a.downloadedAt),
    [downloads],
  );

  if (selectedReciter) {
    return (
      <ReciterSurahsView
        reciter={selectedReciter}
        initialMoshaf={selectedInitialMoshaf}
        onBackToList={() => {
          setSelectedReciterId(null);
          setSelectedInitialMoshafId(undefined);
        }}
      />
    );
  }

  const paddingBottom = insets.bottom + (currentTrack ? 96 : 24);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("reciters.title")}
        subtitle={t("reciters.subtitleCount", {
          count: formatDigits(reciters.length),
        })}
        logo={logo}
      />

      <View style={[styles.topControls, contentContainer]}>
        <AppFilterTabs
          options={mainTabs}
          value={activeTab}
          onChange={(v) => setActiveTab(v as MainTab)}
        />

        {activeTab === "reciters" ? (
          <>
            <AppInput
              value={query}
              onChangeText={setQuery}
              placeholder={t("reciters.searchPlaceholder")}
              icon={<Search size={18} color={THEME.colors.textSecondary} />}
            />
            <AppChipTabs
              options={[
                { label: t("reciters.all"), value: "all", count: reciters.length },
                {
                  label: t("reciters.favorites"),
                  value: "favorites",
                  count: favoriteReciterIds.length,
                },
              ]}
              value={reciterFilter}
              onChange={(v) => setReciterFilter(v as ReciterFilter)}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.moshafChipsRow}
            >
              {RIWAYAH_KEYS.map((opt) => {
                const active = riwayahFilter === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    style={[
                      styles.moshafChip,
                      active && styles.moshafChipActive,
                    ]}
                    onPress={() => setRiwayahFilter(opt.value)}
                  >
                    <Text
                      style={[
                        styles.moshafChipText,
                        active && styles.moshafChipTextActive,
                      ]}
                    >
                      {t(opt.key)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                gap: 4,
                marginTop: 6,
                alignSelf: "flex-end",
              }}
              onPress={() => {
                clearError();
                void refreshReciters(true);
              }}
            >
              <RefreshCw size={12} color={THEME.colors.errorText} />
              <Text style={[styles.errorText, { textDecorationLine: "underline" }]}>
                {t("common.retry")}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {activeTab === "reciters" ? (
        <FlatList
          data={filteredReciters}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.listContent,
            contentContainer,
            { paddingBottom },
          ]}
          ListEmptyComponent={
            loadingReciters ? (
              <ActivityIndicator
                style={{ marginTop: 32 }}
                color={THEME.colors.primary}
              />
            ) : (
              <Text style={styles.emptyText}>
                {t("reciters.noRecitersMatch")}
              </Text>
            )
          }
          renderItem={({ item }) => {
            const fav = isFavoriteReciter(item.id);
            const moshafs = getReciterMoshafs(item);
            const matchedMoshaf =
              riwayahFilter !== "all"
                ? moshafs.find((m) =>
                    matchesRiwayahFilter(m.name, riwayahFilter),
                  ) ?? item.moshaf
                : item.moshaf;

            return (
              <Pressable
                style={styles.reciterCard}
                onPress={() => {
                  setSelectedReciterId(item.id);
                  setSelectedInitialMoshafId(matchedMoshaf.id);
                }}
              >
                <View style={styles.reciterRight}>
                  <View style={styles.letterAvatar}>
                    {item.imageUrl ? (
                      <Image
                        source={{ uri: item.imageUrl }}
                        style={{ width: 42, height: 42, borderRadius: 21 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.letterText}>{item.letter}</Text>
                    )}
                  </View>
                  <View style={styles.reciterTexts}>
                    <View style={styles.reciterNameRow}>
                      <Text style={styles.reciterName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {moshafs.length > 1 ? (
                        <View style={styles.moshafCountBadge}>
                          <Text style={styles.moshafCountText}>
                            {t("reciters.recitationsCount", {
                              count: formatDigits(moshafs.length),
                            })}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.reciterMeta} numberOfLines={1}>
                      {`${matchedMoshaf.name} · ${t("reciters.surahTotal", { count: formatDigits(matchedMoshaf.surahTotal) })}`}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={styles.heartBtn}
                  onPress={() => toggleFavoriteReciter(item.id)}
                >
                  <Heart
                    size={18}
                    color={fav ? "#C0392B" : THEME.colors.textSecondary}
                    fill={fav ? "#C0392B" : "none"}
                  />
                </Pressable>
              </Pressable>
            );
          }}
        />
      ) : null}

      {activeTab === "saved" ? (
        <SavedRecordingsList
          contentContainer={contentContainer}
          paddingBottom={paddingBottom}
        />
      ) : null}

      {activeTab === "downloads" ? (
        <DownloadsList
          items={downloadsList}
          contentContainer={contentContainer}
          paddingBottom={paddingBottom}
        />
      ) : null}

      {currentTrack ? (
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          isBuffering={isBuffering}
          bottomInset={insets.bottom}
          onTogglePlayPause={togglePlayPause}
          onStop={stopAudio}
        />
      ) : null}
    </SafeAreaView>
  );
}
