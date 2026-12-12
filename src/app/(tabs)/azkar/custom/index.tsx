import { useState } from "react";
import { View, Text, Image, FlatList, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, type Href } from "expo-router";
import { Plus, Search } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { normalizeArabic } from "@/utils/arabic";
import { useCustomAzkar, type CustomDhikr } from "@/context/CustomAzkarContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import CustomDhikrCard from "@/features/azkar/components/CustomDhikrCard";
import FooterNote from "@/features/azkar/components/FooterNote";
import ConfirmDeleteModal from "@/features/quran/components/ConfirmDeleteModal";
import { CUSTOM_AZKAR_QUOTE } from "@/constants/azkar";
const TAB_BAR_HEIGHT = 64;
const RECENT_MS = 24 * 60 * 60 * 1000; // "أضيف حديثاً" = آخر ٢٤ ساعة
// const QUOTE = "«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ»";

export default function CustomAzkarScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t } = useTranslation();
  const { customAzkar, removeCustom } = useCustomAzkar();

  const [query, setQuery] = useState("");
  const [renderNow] = useState(() => Date.now());
  const [menuId, setMenuId] = useState<string | null>(null);
  // الذكر اللي بدنا نحذفه (بنتركه محفوظ عشان نص النافذة ما يختفي وقت التسكير)
  const [deleteTarget, setDeleteTarget] = useState<CustomDhikr | null>(null);
  const [deleteVisible, setDeleteVisible] = useState(false);

  const needle = normalizeArabic(query);
  const items = customAzkar.filter(
    (dhikr) => needle === "" || normalizeArabic(dhikr.text).includes(needle),
  );

  const openForm = (id?: string) =>
    router.push((id ? `/azkar/custom/new?id=${id}` : "/azkar/custom/new") as Href);

  const askDelete = (dhikr: CustomDhikr) => {
    setMenuId(null);
    setDeleteTarget(dhikr);
    setDeleteVisible(true);
  };

  const confirmDelete = () => {
    if (deleteTarget) removeCustom(deleteTarget.id);
    setDeleteVisible(false);
  };

  const header = (
    <View style={styles.header}>
      <AppInput
        value={query}
        onChangeText={setQuery}
        placeholder={t("azkar.searchCustomPlaceholder")}
        icon={<Search size={20} color={THEME.colors.textSecondary} />}
      />
    </View>
  );

  const footer = (
    <View>
      <View style={styles.addWrap}>
        <AppButton
          title={t("azkar.addCustomDhikr")}
          onPress={() => openForm()}
          icon={<Plus size={18} color="#FFFFFF" />}
          iconPosition="right"
        />
      </View>

      <View style={styles.quoteWrap}>
        <FooterNote quote={CUSTOM_AZKAR_QUOTE} brand={null} bordered={false} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("azkar.customTitle")}
        subtitle={t("azkar.customPageSubtitle")}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CustomDhikrCard
          onPress={() =>
  router.push(`/azkar/tasbeeh?dhikr=custom-${item.id}` as Href)
}
            text={item.text}
            repeat={item.repeat}
            isNew={renderNow - item.createdAt < RECENT_MS}
            menuOpen={menuId === item.id}
            onToggleMenu={() => setMenuId((cur) => (cur === item.id ? null : item.id))}
            onEdit={() => {
                  console.log("EDIT PRESSED");
              setMenuId(null);
              openForm(item.id);
            }}
            onDelete={() => askDelete(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {needle === "" ? t("azkar.customEmpty") : t("azkar.customSearchEmpty")}
          </Text>
        }
        ListFooterComponent={footer}
        onScrollBeginDrag={() => setMenuId(null)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      />

      <ConfirmDeleteModal
        visible={deleteVisible}
        onClose={() => setDeleteVisible(false)}
        onConfirm={confirmDelete}
        title={t("azkar.deleteDhikrTitle")}
        message={t("azkar.deleteDhikrMsg")}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    marginBottom: 20,
  },
  separator: {
    height: 12,
  },
  empty: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    lineHeight: 24,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    paddingVertical: 32,
  },
  addWrap: {
    minWidth: 168,
    maxWidth: "100%",
    alignSelf: "flex-start", // عاليسار متل التصميم
    marginTop: 20,
  },
  quoteWrap: {
    marginTop: 56,
  },
});