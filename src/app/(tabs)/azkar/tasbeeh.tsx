import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  Vibration,
  StyleSheet,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "@/hooks/useResponsive";
import { router, useLocalSearchParams } from "expo-router";
import { Check, Flag, List, Pointer, RotateCcw } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { TASBEEH_PRESETS, type TasbeehOption } from "@/constants/tasbeeh";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useCustomAzkar } from "@/context/CustomAzkarContext";
import AppBar from "@/components/ui/AppBar";
import AppBottomSheet from "@/components/ui/AppBottomSheet";
import TasbeehPicker from "@/components/azkar/TasbeehPicker";

const TAB_BAR_HEIGHT = 64;
const GOLD = "#C9A24D";

type TasbeehState = {
  dhikrId: string | null;
  count: number;
};

export default function TasbeehScreen() {
  const insets = useSafeAreaInsets();
  const { width, contentContainer, clamp } = useResponsive();
  const outerSize = Math.round(clamp(width * 0.5, 164, 220));
  const innerSize = Math.round(outerSize * 0.75);
  const dialHeight = Math.round(outerSize + 36);
  const { dhikr: dhikrParam } = useLocalSearchParams<{ dhikr?: string }>();
  const { customAzkar } = useCustomAzkar();

  const [state, setState, isLoaded] = usePersistedState<TasbeehState>(
    "tarteel.tasbeeh",
    { dhikrId: null, count: 0 },
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  // لو انفتحت الشاشة من ذكر معيّن (?dhikr=...): بدّلي له (بعد ما ينقرا المحفوظ)
  useEffect(() => {
    if (!isLoaded || !dhikrParam) return;
    setState((current) =>
      current.dhikrId === dhikrParam ? current : { dhikrId: dhikrParam, count: 0 },
    );
  }, [isLoaded, dhikrParam]);

  if (!isLoaded) {
    return <SafeAreaView style={styles.safe} edges={["top"]} />;
  }

  // كل الأذكار المتاحة: الشائعة + أذكاري الخاصة
  const options: TasbeehOption[] = [
    ...TASBEEH_PRESETS,
    ...customAzkar.map((d) => ({
      id: `custom-${d.id}`,
      text: d.text,
      target: d.repeat,
      group: "أذكاري الخاصة",
    })),
  ];

  // الذكر المختار (وإذا انحذف، منرجع لأول ذكر)
  const selected = options.find((o) => o.id === state.dhikrId) ?? options[0];
  const target = Math.max(1, selected.target);
  const count = state.dhikrId === selected.id ? Math.min(state.count, target) : 0;
  const remaining = target - count;
  const completed = remaining === 0;

  const handleTap = () => {
    if (completed) return;

    if (count + 1 === target) Vibration.vibrate(200); // إشارة الإكمال

    setState((current) => {
      const base = current.dhikrId === selected.id ? current.count : 0;
      return { dhikrId: selected.id, count: Math.min(base + 1, target) };
    });
  };

  const handleReset = () => setState({ dhikrId: selected.id, count: 0 });

  const handleSelect = (option: TasbeehOption) => {
    setState({ dhikrId: option.id, count: 0 });
    setPickerOpen(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="المسبحة الإلكترونية"
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
        ]}
      >
        {/* الذكر المختار */}
        <View style={styles.card}>
          <Text style={styles.chosenLabel}>الذِّكْرُ المُختار</Text>
          <Text style={styles.chosenText} numberOfLines={3}>
            {selected.text}
          </Text>
        </View>

        {/* العدّاد: الضغط بأي مكان بالكارد */}
        <Pressable style={styles.counterCard} onPress={handleTap}>
          <View style={styles.stepChip}>
            <Text style={styles.stepText}>+1</Text>
          </View>

          <View style={[styles.dial, { height: dialHeight }]}>
            <View
              style={[
                styles.outerCircle,
                {
                  width: outerSize,
                  height: outerSize,
                  borderRadius: outerSize / 2,
                },
              ]}
            />
            <View
              style={[
                styles.innerCircle,
                {
                  width: innerSize,
                  height: innerSize,
                  borderRadius: innerSize / 2,
                },
              ]}
            />

            <View style={styles.dialContent}>
              <View style={styles.numbers}>
                <Text style={styles.count}>{count}</Text>
                <Text style={styles.total}>{`${target}/`}</Text>
              </View>

              <View style={styles.hint}>
                {completed ? (
                  <Check size={14} color={THEME.colors.primary} />
                ) : (
                  <Pointer size={14} color={GOLD} />
                )}
                <Text style={styles.hintText}>
                  {completed
                    ? "أتممت الذكر، تقبّل الله منك"
                    : "اضغط في أي مكان هنا للتسبيح"}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>

        {/* المتبقي */}
        <View style={styles.card}>
          <View style={styles.remainingRow}>
            <View style={styles.remainingTitle}>
              <Flag size={14} color={THEME.colors.primary} />
              <Text style={styles.remainingLabel}>المتبقي</Text>
            </View>
            <Text style={styles.remainingValue}>{`${remaining} مرة`}</Text>
          </View>

          {/* التعبئة بتبدأ من اليمين */}
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${(count / target) * 100}%` }]} />
          </View>
        </View>

        {/* الأزرار */}
        <View style={styles.buttonsRow}>
          <Pressable style={styles.button} onPress={handleReset}>
            <RotateCcw size={16} color={THEME.colors.textSecondary} />
            <Text style={styles.buttonText}>إعادة التصفير</Text>
          </Pressable>

          <Pressable style={styles.button} onPress={() => setPickerOpen(true)}>
            <List size={16} color={GOLD} />
            <Text style={[styles.buttonText, styles.buttonTextGreen]}>
              اختيار ذكر آخر
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <AppBottomSheet visible={pickerOpen} onClose={() => setPickerOpen(false)}>
        <TasbeehPicker
          options={options}
          selectedId={selected.id}
          onSelect={handleSelect}
        />
      </AppBottomSheet>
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
    gap: 16,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },

  chosenLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: GOLD,
    textAlign: "center",
  },
  chosenText: {
    marginTop: 12,
    fontFamily: THEME.typography.fontFamily.quran,
    fontSize: 28,
    lineHeight: 52,
    color: THEME.colors.text,
    textAlign: "center",
  },

  counterCard: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  stepChip: {
    position: "absolute",
    top: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ECE9DF",
  },
  stepText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  dial: {
    height: 230,
    alignItems: "center",
    justifyContent: "center",
  },
  outerCircle: {
    position: "absolute",
    width: 192,
    height: 192,
    borderRadius: 96,
    backgroundColor: "#F3F2EB",
  },
  innerCircle: {
    position: "absolute",
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: "#EAF4EF",
  },
  dialContent: {
    alignItems: "center",
    gap: 10,
  },
  numbers: {
    flexDirection: "row-reverse",
    alignItems: "flex-end",
    gap: 6,
  },
  count: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 64,
    lineHeight: 72,
    color: THEME.colors.primary,
  },
  total: {
    marginBottom: 12,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 22,
    color: THEME.colors.textSecondary,
  },
  hint: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  hintText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },

  remainingRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  remainingTitle: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  remainingLabel: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.primary,
  },
  remainingValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  track: {
    flexDirection: "row-reverse",
    height: 8,
    marginTop: 12,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#E6E4DA",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: THEME.colors.primary,
  },

  buttonsRow: {
    flexDirection: "row-reverse",
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  buttonText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.textSecondary,
  },
  buttonTextGreen: {
    color: THEME.colors.primary,
  },
});