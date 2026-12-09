import { useState } from "react";
import { View, Text, Image, Linking, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Constants from "expo-constants";
import { FileText, Headset, LogOut, ShieldCheck, User } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { TAB_BAR_HEIGHT } from "@/constants/layout";
import { APP_LINKS } from "@/constants/links";
import { useSettings } from "@/context/SettingsContext";
import AppBar from "@/components/ui/AppBar";
import AppSwitch from "@/components/ui/AppSwitch";
import ConfirmDeleteModal from "@/components/quran/ConfirmDeleteModal";
import SettingsSection from "@/components/settings/SettingsSection";
import SettingsRow from "@/components/settings/SettingsRow";
const GREEN = THEME.colors.primary;
const RED = "#D32F2F";

export default function SettingsScreen() {
  
  const insets = useSafeAreaInsets();
  const {
    fontSize,
    lightMode,
    setLightMode,
    notificationsEnabled,
    setNotificationsEnabled,
    azkarReminders,
    setAzkarReminders,
  } = useSettings();

  const [logoutOpen, setLogoutOpen] = useState(false);

  // الإصدار من app.json
  const version = Constants.expoConfig?.version ?? "1.0.0";

  const handleLogout = () => {
  setLogoutOpen(false);
  // TODO: تسجيل الخروج الفعلي (بيحتاج نظام تسجيل دخول حقيقي)
  console.log("TODO: sign out");
};
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* شاشة رئيسية: بدون onBack */}
      <AppBar
        title="الإعدادات"
        logo={
          <Image
            source={require("../../assets/images/trtel_logo (1).png")}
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
        {/* ١) الحساب */}
        <SettingsSection title="الحساب">
          <SettingsRow
            icon={<User size={20} color={GREEN} />}
            iconTone="green"
            title="الملف الشخصي"
            subtitle="إدارة بياناتك الشخصية"
            chevron
            onPress={() => console.log("TODO: الملف الشخصي")}
          />

          <SettingsRow
            icon={<LogOut size={20} color={RED} />}
            iconTone="red"
            title="تسجيل الخروج"
            danger
            onPress={() => setLogoutOpen(true)}
          />
        </SettingsSection>

        {/* ٢) تفضيلات التطبيق */}
        <SettingsSection title="تفضيلات التطبيق" divided={false}>
          <SettingsRow
            title="المظهر"
            trailing={
              <View style={styles.modeGroup}>
                <Text style={styles.modeLabel}>{lightMode ? "فاتح" : "داكن"}</Text>
                <AppSwitch value={lightMode} onValueChange={setLightMode} />
              </View>
            }
          />

          <View style={styles.divider} />

          {/* معاينة الخط القرآني بحجمك المحفوظ */}
          <View style={styles.previewWrap}>
            <View style={styles.preview}>
              <Text
                style={[
                  styles.previewText,
                  { fontSize, lineHeight: Math.round(fontSize * 1.9) },
                ]}
              >
                وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا
              </Text>
            </View>
          </View>
        </SettingsSection>

        {/* ٣) التنبيهات */}
        <SettingsSection title="التنبيهات">
          <SettingsRow
            title="إشعارات التطبيق"
            subtitle="استقبل التنبيهات المتعلقة بحسابك وحلقاتك"
            trailing={
              <AppSwitch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
              />
            }
          />

          <SettingsRow
            title="تذكيرات الأذكار"
            subtitle="تذكيرك بورد الأذكار اليومي"
            trailing={<AppSwitch value={azkarReminders} onValueChange={setAzkarReminders} />}
          />
        </SettingsSection>

        {/* ٤) حول التطبيق والدعم */}
        <SettingsSection title="حول التطبيق والدعم">
          <SettingsRow
            icon={<Headset size={20} color={GREEN} />}
            title="تواصل معنا"
            chevron
            onPress={() => Linking.openURL(APP_LINKS.contact)}
          />

          <SettingsRow
            icon={<ShieldCheck size={20} color={GREEN} />}
            title="سياسة الخصوصية"
            chevron
            onPress={() => Linking.openURL(APP_LINKS.privacy)}
          />

          <SettingsRow
            icon={<FileText size={20} color={GREEN} />}
            title="شروط الاستخدام"
            chevron
            onPress={() => Linking.openURL(APP_LINKS.terms)}
          />
        </SettingsSection>

        {/* ٥) اسم التطبيق والإصدار */}
        <View style={styles.footer}>
          <Text style={styles.appName}>ترتيل</Text>
          <Text style={styles.version}>{`الإصدار ${version}`}</Text>
        </View>
      </ScrollView>

      <ConfirmDeleteModal
        visible={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        title="تسجيل الخروج؟"
        message="سيتم تسجيل خروجك من حسابك على هذا الجهاز."
        confirmLabel="تسجيل الخروج"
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
    gap: 22,
  },

  modeGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  modeLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
    backgroundColor: "#EFECE3",
  },
  previewWrap: {
    padding: 16,
  },
  preview: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#F5EDD8",
    borderWidth: 1,
    borderColor: "#E7DBB8",
  },
  previewText: {
    fontFamily: THEME.typography.fontFamily.quran,
    color: THEME.colors.primary,
    textAlign: "center",
  },

  footer: {
    alignItems: "center",
    gap: 2,
    marginTop: 4,
  },
  appName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.textSecondary,
  },
  version: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
});