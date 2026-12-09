import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Heart, Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useQuranAudio } from "@/context/QuranAudioContext";
import type { Reciter } from "@/services/recitersApi";
import { useResponsive } from "@/hooks/useResponsive";
import { toArabicDigits } from "@/utils/arabic";
import AppBar from "@/components/ui/AppBar";
import AppFilterTabs from "@/components/ui/AppFilterTabs";
import AppChipTabs from "@/components/ui/AppChipTabs";
import AppInput from "@/components/ui/AppInput";

import {
  filterRecitersList,
  MAIN_TABS,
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
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function RecitersPage() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const {
    reciters,
    loadingReciters,
    favoriteReciterIds,
    downloads,
    currentTrack,
    isPlaying,
    error,
    toggleFavoriteReciter,
    isFavoriteReciter,
    togglePlayPause,
    stopAudio,
  } = useQuranAudio();

  const [activeTab, setActiveTab] = useState<MainTab>("reciters");
  const [reciterFilter, setReciterFilter] = useState<ReciterFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedReciter, setSelectedReciter] = useState<Reciter | null>(null);

  const filteredReciters = useMemo(
    () => filterRecitersList(reciters, reciterFilter, favoriteReciterIds, query),
    [favoriteReciterIds, query, reciterFilter, reciters],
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
        onBackToList={() => setSelectedReciter(null)}
      />
    );
  }

  const paddingBottom = insets.bottom + (currentTrack ? 96 : 24);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="قرّاء القرآن والتلاوات"
        subtitle={`${toArabicDigits(reciters.length)} قارئ متاح`}
        logo={logo}
      />

      <View style={[styles.topControls, contentContainer]}>
        <AppFilterTabs
          options={MAIN_TABS}
          value={activeTab}
          onChange={(v) => setActiveTab(v as MainTab)}
        />

        {activeTab === "reciters" ? (
          <>
            <AppInput
              value={query}
              onChangeText={setQuery}
              placeholder="ابحث باسم القارئ أو الرواية..."
              icon={<Search size={18} color={THEME.colors.textSecondary} />}
            />
            <AppChipTabs
              options={[
                { label: "الكل", value: "all", count: reciters.length },
                {
                  label: "المفضلون",
                  value: "favorites",
                  count: favoriteReciterIds.length,
                },
              ]}
              value={reciterFilter}
              onChange={(v) => setReciterFilter(v as ReciterFilter)}
            />
          </>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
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
              <Text style={styles.emptyText}>لا يوجد قرّاء مطابقون لبحثك.</Text>
            )
          }
          renderItem={({ item }) => {
            const fav = isFavoriteReciter(item.id);
            return (
              <Pressable
                style={styles.reciterCard}
                onPress={() => setSelectedReciter(item)}
              >
                <View style={styles.reciterRight}>
                  <View style={styles.letterAvatar}>
                    <Text style={styles.letterText}>{item.letter}</Text>
                  </View>
                  <View style={styles.reciterTexts}>
                    <Text style={styles.reciterName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.reciterMeta} numberOfLines={1}>
                      {`${item.moshaf.name} · ${toArabicDigits(item.moshaf.surahTotal)} سورة`}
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
          bottomInset={insets.bottom}
          onTogglePlayPause={togglePlayPause}
          onStop={stopAudio}
        />
      ) : null}
    </SafeAreaView>
  );
}
