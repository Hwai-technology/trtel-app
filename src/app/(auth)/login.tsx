import { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
} from "lucide-react-native";
import { router, type Href } from "expo-router";

import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import DevQuickFillBar from "@/features/auth/components/DevQuickFillBar";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { validateLoginForm } from "@/utils/validation";

export default function LoginScreen() {
  const { t, locale, setLocale, textAlign, writingDirection } = useTranslation();
  const { login, authLoading, authErrorKey, clearAuthError } = useAuth();
  const { authContainer } = useResponsive();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localErrorKey, setLocalErrorKey] = useState<TranslationKey | null>(
    null,
  );

  const canSubmit =
    email.trim().length > 0 && password.length > 0 && !authLoading;

  const handleLogin = async () => {
    const errKey = validateLoginForm(email, password);
    if (errKey) {
      setLocalErrorKey(errKey);
      return;
    }
    setLocalErrorKey(null);
    const ok = await login({ email: email.trim(), password });
    if (ok) {
      router.replace("/" as Href);
    }
  };

  const activeErrorKey = localErrorKey ?? authErrorKey;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, authContainer]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top language toggle */}
          <View style={styles.topBar}>
            <Pressable
              style={styles.langPill}
              onPress={() => setLocale(locale === "ar" ? "en" : "ar")}
            >
              <Globe size={14} color={THEME.colors.primary} />
              <Text style={styles.langText}>
                {locale === "ar" ? "English" : "العربية"}
              </Text>
            </Pressable>
          </View>

          {/* Brand Emblem + Title */}
          <View style={styles.brandBlock}>
            <View style={styles.logoCard}>
              <Image
                source={require("../../assets/images/trtel_logo (1).png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>{t("auth.loginTitle")}</Text>
            <Text style={styles.subtitle}>{t("auth.loginSubtitle")}</Text>
          </View>

          {/* Main Elevated Form Card */}
          <View style={styles.formCard}>
            {activeErrorKey ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{t(activeErrorKey)}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={[styles.label, { textAlign, writingDirection }]}>
                {t("auth.emailLabel")}
              </Text>
              <AppInput
                value={email}
                onChangeText={(v) => {
                  clearAuthError();
                  setLocalErrorKey(null);
                  setEmail(v);
                }}
                placeholder={t("auth.emailPlaceholder")}
                keyboardType="email-address"
                icon={<Mail size={18} color={THEME.colors.primary} />}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { textAlign, writingDirection }]}>
                {t("auth.passwordLabel")}
              </Text>
              <AppInput
                value={password}
                onChangeText={(v) => {
                  clearAuthError();
                  setLocalErrorKey(null);
                  setPassword(v);
                }}
                placeholder={t("auth.passwordPlaceholder")}
                secureTextEntry={!showPassword}
                icon={<Lock size={18} color={THEME.colors.primary} />}
                rightIcon={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={8}
                  >
                    {showPassword ? (
                      <EyeOff size={18} color={THEME.colors.textSecondary} />
                    ) : (
                      <Eye size={18} color={THEME.colors.textSecondary} />
                    )}
                  </Pressable>
                }
              />
            </View>

            <View style={styles.submitWrap}>
              <AppButton
                title={t("auth.loginButton")}
                onPress={() => void handleLogin()}
                disabled={!canSubmit}
                loading={authLoading}
                icon={<ArrowLeft size={18} color="#FFFFFF" />}
              />
            </View>

            <DevQuickFillBar
              onSelect={(devEmail, devPassword) => {
                clearAuthError();
                setLocalErrorKey(null);
                setEmail(devEmail);
                setPassword(devPassword);
              }}
            />
          </View>

          {/* Switch to Register */}
          <Pressable
            style={styles.switchCard}
            onPress={() => {
              clearAuthError();
              setLocalErrorKey(null);
              router.push("/register" as Href);
            }}
          >
            <Text style={styles.switchLink}>{t("auth.noAccount")}</Text>
          </Pressable>

          <Pressable
            style={styles.aboutBtn}
            onPress={() => router.push("/about" as Href)}
          >
            <Text style={styles.aboutLink}>{t("about.menuTitle")}</Text>
          </Pressable>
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
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 36,
    justifyContent: "center",
    gap: 14,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: THEME.radius.full,
    ...THEME.shadows.small,
  },
  langText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 20,
    paddingHorizontal: 4,
    color: THEME.colors.primary,
  },
  brandBlock: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 8,
  },
  logoCard: {
    width: 172,
    height: 76,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#CDE3DA",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    ...THEME.shadows.medium,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  title: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 24,
    lineHeight: 36,
    color: THEME.colors.text,
    textAlign: "center",
  },
  subtitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13.5,
    lineHeight: 22,
    color: "#4A5D57",
    textAlign: "center",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E8E4D8",
    padding: 18,
    gap: 14,
    ...THEME.shadows.medium,
  },
  errorBox: {
    backgroundColor: THEME.colors.errorBackground,
    borderWidth: 1,
    borderColor: THEME.colors.errorBorder,
    borderRadius: THEME.radius.sm,
    padding: 12,
  },
  errorText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: THEME.colors.errorText,
    textAlign: "right",
  },
  field: {
    gap: 8,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13.5,
    lineHeight: 22,
    color: THEME.colors.text,
    textAlign: "right",
  },
  submitWrap: {
    marginTop: 6,
  },
  switchCard: {
    backgroundColor: "#EEF8F4",
    borderWidth: 1,
    borderColor: "#CFE7DE",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  switchLink: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13.5,
    lineHeight: 22,
    color: THEME.colors.primary,
    textAlign: "center",
  },
  aboutBtn: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  aboutLink: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 22,
    color: "#4A5D57",
    textAlign: "center",
    textDecorationLine: "underline",
  },
});
