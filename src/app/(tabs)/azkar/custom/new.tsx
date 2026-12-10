import { useEffect, useState } from "react";
import {
  View,
  Image,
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
import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import AppInput from "@/components/ui/AppInput";
import AppTextArea from "@/components/ui/AppTextArea";
import FormField from "@/components/ui/FormField";
import InfoNote from "@/components/ui/InfoNote";
import FooterNote from "@/components/azkar/FooterNote";

const TAB_BAR_HEIGHT = 64;
const MAX_REPEAT = 9999;

// بيخلّي بس الأرقام (وبيحوّل العربية لإنجليزية)
const onlyDigits = (value: string) => toEnglishDigits(value).replace(/\D/g, "");

export default function CustomDhikrFormScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();
  const { customAzkar, addCustom, updateCustom } = useCustomAzkar();

  const editing = customAzkar.find((d) => d.id === id);
  const isEditing = editing !== undefined;

  const [text, setText] = useState("");
  const [repeat, setRepeat] = useState("");

  // بالتعديل: عبّي الحقول بالقيم الحالية (بس لما يتوفر الذكر)
  useEffect(() => {
    if (!editing) return;
    setText(editing.text);
    setRepeat(editing.repeat > 1 ? String(editing.repeat) : "");
  }, [editing?.id]);

  const canSave = text.trim().length > 0;

  const handleSave = () => {
    // فاضي = مرة وحدة، وغير هيك بنضمن إنه بين ١ وأقصى حد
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
            source={require("../../../../../assets/images/trtel_logo (1).png")}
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
          <FormField label={t("azkar.dhikrTextLabel")} required>
            <AppTextArea
              variant="white"
              minHeight={134}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 20,
  },
  spacer: {
    flex: 1,
    minHeight: 24,
  },
});