import { useMemo, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { PlusCircle, Search } from "lucide-react-native";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import { THEME } from "@/constants/theme";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import CirclesTab from "@/features/admin/pages/admin/CirclesTab";
import { filterAdminCircles } from "@/features/admin/pages/admin/helpers";
import { styles } from "@/features/admin/pages/admin/styles";
import { validateCreateCircleForm } from "@/utils/validation";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminCirclesScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t } = useTranslation();
  const { circles, createCircle, toggleCircleActive } = useCircleRequests();

  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [maxStudents, setMaxStudents] = useState("12");
  const [saving, setSaving] = useState(false);
  const [msgKey, setMsgKey] = useState<TranslationKey | null>(null);
  const [isError, setIsError] = useState(false);

  const filtered = useMemo(
    () => filterAdminCircles(circles, "all", query, {}),
    [circles, query],
  );

  const handleCreate = async () => {
    const errKey = validateCreateCircleForm({
      title,
      category,
      description,
      teacherName,
    });
    if (errKey) {
      setMsgKey(errKey);
      setIsError(true);
      return;
    }

    setSaving(true);
    setMsgKey(null);
    try {
      await createCircle({
        title: title.trim(),
        category: category.trim() || t("circles.defaultCategory"),
        description: description.trim(),
        teacherName: teacherName.trim() || undefined,
        maxStudents: Math.max(1, Number(maxStudents) || 12),
      });
      setTitle("");
      setCategory("");
      setDescription("");
      setTeacherName("");
      setMsgKey("admin.circleCreated");
      setIsError(false);
    } catch {
      setMsgKey("errors.serverError");
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("admin.circlesPage")}
        subtitle={t("admin.circlesSub")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + THEME.spacing.xxxl },
        ]}
      >
        <View style={[styles.card, { gap: 10 }]}>
          <Text style={styles.cardTitle}>{t("admin.createCircle")}</Text>
          <AppInput
            value={title}
            onChangeText={setTitle}
            placeholder={t("admin.circleTitle")}
          />
          <AppInput
            value={category}
            onChangeText={setCategory}
            placeholder={t("admin.circleCategory")}
          />
          <AppInput
            value={teacherName}
            onChangeText={setTeacherName}
            placeholder={t("admin.circleTeacher")}
          />
          <AppInput
            value={description}
            onChangeText={setDescription}
            placeholder={t("admin.circleDescription")}
          />
          <AppInput
            value={maxStudents}
            onChangeText={setMaxStudents}
            placeholder={t("admin.circleMaxStudents")}
            keyboardType="numeric"
          />

          {msgKey ? (
            <Text
              style={{
                fontFamily: THEME.typography.fontFamily.medium,
                fontSize: 12,
                textAlign: "right",
                color: isError ? THEME.colors.errorText : THEME.colors.primary,
              }}
            >
              {t(msgKey)}
            </Text>
          ) : null}

          <AppButton
            title={t("admin.saveCircle")}
            onPress={() => void handleCreate()}
            loading={saving}
            icon={<PlusCircle size={16} color="#FFFFFF" />}
          />
        </View>

        <AppInput
          value={query}
          onChangeText={setQuery}
          placeholder={t("common.search")}
          icon={<Search size={18} color={THEME.colors.textSecondary} />}
        />

        <CirclesTab
          circles={filtered}
          isCircleActive={(c) => c.isActive !== false}
          onToggleActive={(c) => void toggleCircleActive(c)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
