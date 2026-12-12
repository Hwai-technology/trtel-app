import { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { Check, RefreshCw } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { CUSTOM_AZKAR_QUOTE } from "@/constants/azkar";
import { toEnglishDigits } from "@/utils/arabic";
import { useCustomAzkar } from "@/context/CustomAzkarContext";
import { useTranslation } from "@/context/SettingsContext";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import AppTextArea from "@/shared/ui/AppTextArea";
import FormField from "@/shared/ui/FormField";
import InfoNote from "@/shared/ui/InfoNote";
import FooterNote from "@/features/azkar/components/FooterNote";

const TAB_BAR_HEIGHT = 64;
const MAX_REPEAT = 9999;
const REPEAT_PRESETS = [1, 3, 7, 33, 100] as const;

const onlyDigits = (value: string) => toEnglishDigits(value).replace(/\D/g, "");

export default function CustomDhikrFormScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t, formatDigits, rowDirection, textAlign } = useTranslation();
  const { customAzkar, addCustom, updateCustom } = useCustomAzkar();

  const editing = customAzkar.find((d) => d.id === id);
  const isEditing = editing !== undefined;

  const [hydratedId, setHydratedId] = useState<string | undefined>(editing?.id);
  const [text, setText] = useState(() => editing?.text ?? "");
  const [repeat, setRepeat] = useState(() =>
    editing && editing.repeat > 1 ? String(editing.repeat) : "",
  );

  // If customAzkar finishes hydrating from storage after mount, populate once cleanly
  if (editing && hydratedId !== editing.id) {
    setHydratedId(editing.id);
    setText(editing.text);
    setRepeat(editing.repeat > 1 ? String(editing.repeat) : "");
  }

  const parsedRepeat = (() => {
    const digits = onlyDigits(repeat);
    if (digits === "") return 1;
    const n = parseInt(digits, 10);
    return Number.isNaN(n) ? 1 : n;
  })();

  const canSave = text.trim().length > 0;

  const handleSave = () => {
    const digits = onlyDigits(repeat);
    const repeatCount =
      digits === "" ? 1 : Math.min(Math.max(parseInt(digits, 10), 1), MAX_REPEAT);

    if (editing) updateCustom(editing.id, text, repeatCount);
    else addCustom(text, repeatCount);

    router.dismissTo("/azkar/custom" as Href);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("azkar.customTitle")}
        subtitle={
          isEditing ? t("azkar.editCustomSubtitle") : t("azkar.newCustomSubtitle")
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

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 24 },
          ]}
        >
          <View style={styles.formCard}>
            <FormField label={t("azkar.dhikrTextLabel")} required>
              <AppTextArea
                variant="white"
                minHeight={136}
                value={text}
                onChangeText={setText}
                placeholder={t("azkar.dhikrTextPlaceholder")}
              />
            </FormField>

            <FormField
              label={t("azkar.repeatCountLabel")}
              optionalLabel={t("azkar.optional")}
              helperText={t("azkar.repeatHelper")}
            >
              <AppInput
                value={repeat}
                onChangeText={(value) => setRepeat(onlyDigits(value).slice(0, 4))}
                placeholder={t("azkar.repeatPlaceholder")}
                keyboardType="numeric"
              />
            </FormField>

            <View style={styles.presetsSection}>
              <Text style={[styles.presetsLabel, { textAlign }]}>
                {t("azkar.quickRepeatPresets")}
              </Text>
              <View style={[styles.presetsRow, { flexDirection: rowDirection }]}>
                {REPEAT_PRESETS.map((preset) => {
                  const active = parsedRepeat === preset;
                  const label =
                    preset === 1
                      ? t("azkar.repeatOnce")
                      : t("azkar.repeatTimes", { count: formatDigits(preset) });
                  return (
                    <Pressable
                      key={preset}
                      onPress={() => setRepeat(preset === 1 ? "" : String(preset))}
                      style={({ pressed }) => [
                        styles.presetChip,
                        active && styles.presetChipActive,
                        pressed && styles.presetChipPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          active && styles.presetChipTextActive,
                        ]}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          <InfoNote
            icon={<RefreshCw size={16} color={THEME.colors.primary} />}
            text={t("azkar.customInfoBox")}
          />

          <View style={styles.spacer} />

          <AppButton
            title={isEditing ? t("quran.saveChanges") : t("azkar.saveDhikr")}
            onPress={handleSave}
            disabled={!canSave}
            icon={<Check size={18} color={canSave ? "#FFFFFF" : "#b3bdbb"} />}
          />

          <FooterNote quote={CUSTOM_AZKAR_QUOTE} brand={null} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 18,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    gap: 18,
    borderWidth: 1,
    borderColor: "#E8E4D9",
    ...THEME.shadows.small,
  },
  presetsSection: {
    gap: 10,
  },
  presetsLabel: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    lineHeight: 19,
    color: THEME.colors.textSecondary,
  },
  presetsRow: {
    flexWrap: "wrap",
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: "#F5F3EB",
    borderWidth: 1,
    borderColor: "#E3DDD0",
  },
  presetChipActive: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  presetChipPressed: {
    opacity: 0.85,
  },
  presetChipText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 20,
    color: THEME.colors.text,
  },
  presetChipTextActive: {
    color: "#FFFFFF",
    fontFamily: THEME.typography.fontFamily.bold,
  },
  spacer: {
    flex: 1,
    minHeight: 16,
  },
});
