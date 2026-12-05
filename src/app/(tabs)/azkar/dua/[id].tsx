import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { Check, Info } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { getCollectionOfDua, getDua } from "@/constants/azkar";
import { ordinalLabel } from "@/utils/arabic";
import { useDuaProgress } from "@/context/DuaProgressContext";
import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import RouteStub from "@/components/azkar/RouteStub";
import DuaDetailCard from "@/components/azkar/DuaDetailCard";
import FooterNote from "@/components/azkar/FooterNote";

const TAB_BAR_HEIGHT = 64;
const DUA_QUOTE = "«وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ»";

export default function DuaScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isRead, markRead, resetDuas } = useDuaProgress();

  const dua = getDua(id);
  const collection = getCollectionOfDua(id);

  if (!dua) return <RouteStub title="الدعاء غير موجود" />;

  const read = isRead(dua.id);
  const index = collection?.duas.findIndex((d) => d.id === dua.id) ?? -1;

  // الرجوع لقائمة المجموعة
  const goToList = () => {
    if (collection) router.dismissTo(`/azkar/duas/${collection.id}` as Href);
    else router.back();
  };

  const handlePress = () => {
    // مقروء أصلاً: الزر بيلغي العلامة (وبنضل بالشاشة)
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
        title={collection?.title ?? "دعاء"}
        subtitle={index >= 0 ? `الدعاء ${ordinalLabel(index + 1)}` : undefined}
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
          source={dua.source}
          repeat={dua.repeat}
          context={dua.context}
          isRead={read}
        />

        <View style={styles.actions}>
          <AppButton
            title={read ? "إلغاء علامة المقروء" : "تمت القراءة"}
            variant={read ? "secondary-white" : "primary"}
            onPress={handlePress}
            icon={read ? undefined : <Check size={18} color="#FFFFFF" />}
            iconPosition="right"
          />

          <View style={styles.note}>
            <Info size={14} color={THEME.colors.textSecondary} />
            <Text style={styles.noteText}>
              {read
                ? "قرأت هذا الدعاء. اضغط الزر إن أردت قراءته من جديد."
                : "الضغط على الزر يحفظ قراءتك لهذا الدعاء ويُحدّث تقدمك في قائمة الأدعية."}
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