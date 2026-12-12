import { useState } from "react";
import { View, Text, Image, FlatList, Pressable, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, type Href } from "expo-router";
import { BookHeart, Plus, Search, Sparkles } from "lucide-react-native";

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
const RECENT_MS = 24 * 60 * 60 * 1000;

export default function CustomAzkarScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, formatDigits, rowDirection, textAlign, isRTL } = useTranslation();
  const { customAzkar, removeCustom } = useCustomAzkar();

  const [query, setQuery] = useState("");
  const [renderNow] = useState(() => Date.now());
  const [menuId, setMenuId] = useState<string | null>(null);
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
    <View style={styles.headerWrap}>
      {/* Hero Summary & Primary Add Action Card — Always visible at top */}
      <View style={styles.heroCard}>
        <View style={[styles.heroTopRow, { flexDirection: rowDirection }]}>
          <View style={styles.heroIconBadge}>
            <BookHeart size={22} color={THEME.colors.primary} />
          </View>

          <View style={styles.heroTextCol}>
            <View style={[styles.heroTitleRow, { flexDirection: rowDirection }]}>
              <Text style={[styles.heroTitle, { textAlign }]}>
                {t("azkar.customBannerTitle")}
              </Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {t("azkar.customCountBadge", {
                    count: formatDigits(customAzkar.length),
                  })}
                </Text>
              </View>
            </View>
            <Text style={[styles.heroSubtitle, { textAlign }]}>
              {t("azkar.customPageSubtitle")}
            </Text>
          </View>
        </View>

        <AppButton
          title={t("azkar.addCustomDhikr")}
          onPress={() => openForm()}
          icon={<Plus size={18} color="#FFFFFF" />}
          iconPosition={isRTL ? "right" : "left"}
        />
      </View>

      {customAzkar.length > 0 && (
        <AppInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("azkar.searchCustomPlaceholder")}
          icon={<Search size={20} color={THEME.colors.textSecondary} />}
        />
      )}
    </View>
  );

  const emptyState = (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIconCircle}>
        <Sparkles size={26} color={THEME.colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>
        {needle === "" ? t("azkar.customEmptyTitle") : t("common.noResults")}
      </Text>
      <Text style={styles.emptyDesc}>
        {needle === "" ? t("azkar.customEmpty") : t("azkar.customSearchEmpty")}
      </Text>
      {needle === "" && (
        <View style={styles.emptyBtnWrap}>
          <AppButton
            title={t("azkar.addCustomDhikr")}
            onPress={() => openForm()}
            icon={<Plus size={18} color="#FFFFFF" />}
            iconPosition={isRTL ? "right" : "left"}
          />
        </View>
      )}
    </View>
  );

  const footer = (
    <View style={styles.quoteWrap}>
      <FooterNote quote={CUSTOM_AZKAR_QUOTE} brand={null} bordered={false} />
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
              setMenuId(null);
              openForm(item.id);
            }}
            onDelete={() => askDelete(item)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={emptyState}
        ListFooterComponent={footer}
        onScrollBeginDrag={() => setMenuId(null)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 92 },
        ]}
      />

      {/* Sticky Quick-Add FAB above the bottom tab bar so adding is always 1 tap away */}
      {customAzkar.length > 0 && (
        <Pressable
          onPress={() => openForm()}
          style={({ pressed }) => [
            styles.fab,
            {
              bottom: TAB_BAR_HEIGHT + insets.bottom + 14,
              flexDirection: rowDirection,
            },
            isRTL ? styles.fabStart : styles.fabEnd,
            pressed && styles.fabPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("azkar.addCustomDhikr")}
        >
          <Plus size={19} color="#FFFFFF" strokeWidth={2.4} />
          <Text style={styles.fabText}>{t("azkar.addCustomDhikr")}</Text>
        </Pressable>
      )}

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
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  headerWrap: {
    gap: 14,
    marginBottom: 18,
  },
  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: "#E3DDD0",
    borderTopWidth: 3,
    borderTopColor: THEME.colors.primary,
    ...THEME.shadows.small,
  },
  heroTopRow: {
    alignItems: "flex-start",
    gap: 12,
  },
  heroIconBadge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#E4F2ED",
    borderWidth: 1,
    borderColor: "#C5E2D8",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextCol: {
    flex: 1,
    gap: 4,
  },
  heroTitleRow: {
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  heroTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    lineHeight: 24,
    color: THEME.colors.text,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#F6E9CB",
    borderWidth: 1,
    borderColor: "#E7CFA0",
  },
  countBadgeText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    lineHeight: 17,
    color: "#7B511E",
  },
  heroSubtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 21,
    color: THEME.colors.textSecondary,
  },
  separator: {
    height: 12,
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 22,
    paddingVertical: 30,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#EAE5D8",
    marginTop: 6,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#E5F3EE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    lineHeight: 24,
    color: THEME.colors.text,
    textAlign: "center",
  },
  emptyDesc: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 22,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  emptyBtnWrap: {
    width: "100%",
    marginTop: 8,
  },
  quoteWrap: {
    marginTop: 32,
  },
  fab: {
    position: "absolute",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 26,
    backgroundColor: THEME.colors.primary,
    borderWidth: 1,
    borderColor: "#0A8A77",
    shadowColor: "#034B41",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  fabStart: {
    left: 18,
  },
  fabEnd: {
    right: 18,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  fabText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: "#FFFFFF",
  },
});
