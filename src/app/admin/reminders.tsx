import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Bell, Eye, EyeOff, Trash2 } from "lucide-react-native";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import type { ReminderItem } from "@/interfaces/shared/knowledge.interface";
import { styles } from "@/features/admin/pages/admin/styles";
import {
  createAdminReminderApi,
  deleteAdminReminderApi,
  fetchAdminRemindersApi,
  toggleReminderPublishApi,
} from "@/services/api/knowledgeApi";
import { hasInjectionAttempt } from "@/utils/validation";

const logo = (
  <Image
    source={require("../../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AdminRemindersScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { token } = useAuth();
  const { t } = useTranslation();

  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msgKey, setMsgKey] = useState<TranslationKey | null>(null);
  const [isError, setIsError] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setReminders(await fetchAdminRemindersApi(token));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async () => {
    if (!token) return;
    if (
      hasInjectionAttempt(title) ||
      hasInjectionAttempt(message) ||
      hasInjectionAttempt(category)
    ) {
      setMsgKey("validation.injectionBlocked");
      setIsError(true);
      return;
    }
    if (title.trim().length < 2 || message.trim().length < 4) {
      setMsgKey("validation.invalidInput");
      setIsError(true);
      return;
    }

    setSaving(true);
    setMsgKey(null);
    try {
      const created = await createAdminReminderApi(token, {
        title: title.trim(),
        message: message.trim(),
        category: category.trim() || undefined,
        isPublished,
      });
      setReminders((prev) => [created, ...prev]);
      setTitle("");
      setMessage("");
      setCategory("");
      setMsgKey("knowledge.reminderSaved");
      setIsError(false);
    } catch {
      setMsgKey("errors.serverError");
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (r: ReminderItem) => {
    if (!token) return;
    const updated = await toggleReminderPublishApi(token, r.id, !r.isPublished);
    setReminders((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    await deleteAdminReminderApi(token, id);
    setReminders((prev) => prev.filter((x) => x.id !== id));
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("knowledge.adminRemindersPage")}
        subtitle={t("knowledge.adminRemindersSub")}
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
          <Text style={styles.cardTitle}>{t("knowledge.createReminder")}</Text>

          <AppInput
            value={title}
            onChangeText={setTitle}
            placeholder={t("knowledge.reminderTitle")}
          />
          <AppInput
            value={message}
            onChangeText={setMessage}
            placeholder={t("knowledge.reminderMessage")}
          />
          <AppInput
            value={category}
            onChangeText={setCategory}
            placeholder={t("knowledge.categoryPlaceholder")}
          />

          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={styles.cardSub}>{t("knowledge.publishNow")}</Text>
            <Switch
              value={isPublished}
              onValueChange={setIsPublished}
              trackColor={{ false: "#D9D6CC", true: THEME.colors.primary }}
            />
          </View>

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
            title={t("knowledge.saveReminder")}
            onPress={() => void handleSave()}
            loading={saving}
            icon={<Bell size={16} color="#FFFFFF" />}
          />
        </View>

        {loading ? (
          <ActivityIndicator
            style={{ marginTop: 24 }}
            color={THEME.colors.primary}
          />
        ) : reminders.length === 0 ? (
          <Text style={styles.emptyText}>{t("knowledge.emptyReminders")}</Text>
        ) : (
          <View style={styles.section}>
            {reminders.map((r) => (
              <View key={r.id} style={[styles.card, { gap: 8 }]}>
                <Text style={styles.cardTitle}>{r.title}</Text>
                <Text style={styles.cardSub}>{r.message}</Text>
                <View
                  style={{
                    flexDirection: "row-reverse",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 4,
                  }}
                >
                  <Pressable
                    onPress={() => void handleToggle(r)}
                    style={{
                      flexDirection: "row-reverse",
                      alignItems: "center",
                      gap: 5,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 99,
                      backgroundColor: r.isPublished ? "#E3F2ED" : "#F2EFE7",
                    }}
                  >
                    {r.isPublished ? (
                      <Eye size={14} color={THEME.colors.primary} />
                    ) : (
                      <EyeOff size={14} color={THEME.colors.textSecondary} />
                    )}
                    <Text
                      style={{
                        fontFamily: THEME.typography.fontFamily.bold,
                        fontSize: 11,
                        color: r.isPublished
                          ? THEME.colors.primary
                          : THEME.colors.textSecondary,
                      }}
                    >
                      {r.isPublished
                        ? t("knowledge.published")
                        : t("knowledge.draft")}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => void handleDelete(r.id)}
                    hitSlop={8}
                  >
                    <Trash2 size={16} color="#C0392B" />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
