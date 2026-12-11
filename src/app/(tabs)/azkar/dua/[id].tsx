import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { Check, Info } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { getCollectionOfDua, getDua } from "@/constants/azkar";
import { useDuaProgress } from "@/context/DuaProgressContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import RouteStub from "@/features/azkar/components/RouteStub";
import DuaDetailCard from "@/features/azkar/components/DuaDetailCard";
import FooterNote from "@/features/azkar/components/FooterNote";

const TAB_BAR_HEIGHT = 64;
const DUA_QUOTE = "«وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ»";

export default function DuaScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, formatDigits } = useTranslation();
  const { isRead, markRead, resetDuas } = useDuaProgress();

  const dua = getDua(id);
  const collection = getCollectionOfDua(id);

  if (!dua) return <RouteStub title={t("azkar.duaNotFound")} />;

  const read = isRead(dua.id);
  const index = collection?.duas.findIndex((d) => d.id === dua.id) ?? -1;

  const goToList = () => {
    if (collection) router.dismissTo(`/azkar/duas/${collection.id}` as Href);
    else router.back();
  };

  const handlePress = () => {
    if (read) {
      resetDuas([dua.id]);
      return;
    }

    markRead(dua.id);
    goToList();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={
          collection?.titleKey
            ? t(collection.titleKey)
            : (collection?.title ?? t("azkar.duaFallbackTitle"))
        }
        subtitle={
          index >= 0
            ? t("azkar.duaNumber", { num: formatDigits(index + 1) })
            : undefined
        }
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      >
        <DuaDetailCard
          text={dua.text}
          source={dua.sourceKey ? t(dua.sourceKey) : dua.source}
          repeat={dua.repeat}
          context={dua.contextKey ? t(dua.contextKey) : dua.context}
          isRead={read}
        />

        <View style={styles.actions}>
          <AppButton
            title={read ? t("azkar.unmarkRead") : t("azkar.markRead")}
            variant={read ? "secondary-white" : "primary"}
            onPress={handlePress}
            icon={read ? undefined : <Check size={18} color="#FFFFFF" />}
            iconPosition="right"
          />

          <View style={styles.note}>
            <Info size={14} color={THEME.colors.textSecondary} />
            <Text style={styles.noteText}>
              {read
                ? t("azkar.duaAlreadyReadHint")
                : t("azkar.duaMarkReadHint")}
            </Text>
          </View>
        </View>

        <FooterNote quote={DUA_QUOTE} bordered={false} />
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
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  actions: {
    gap: 14,
    marginTop: 40,
  },
  note: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 4,
  },
  noteText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 22,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});