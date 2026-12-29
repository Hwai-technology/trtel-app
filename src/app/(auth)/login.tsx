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
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  Globe,
  Lock,
  Mail,
  UserRound,
} from "lucide-react-native";
import { router, useLocalSearchParams, type Href } from "expo-router";

import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import DevQuickFillBar, {
  type DevAccountRole,
} from "@/features/auth/components/DevQuickFillBar";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { validateLoginForm } from "@/utils/validation";

export default function LoginScreen() {
  const { reset, email: prefilledEmail } = useLocalSearchParams<{
    reset?: string;
    email?: string;
  }>();
  const { t, locale, setLocale, textAlign, writingDirection, rowDirection } =
    useTranslation();
  const {
    login,
    loginWithBiometric,
    enterGuestMode,
    biometricEnabled,
    hasBiometricSession,
    biometricAccountEmail,
    authLoading,
    authErrorKey,
    clearAuthError,
  } = useAuth();
  const { authContainer } = useResponsive();

  const [email, setEmail] = useState(() => prefilledEmail ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [quickLoadingRole, setQuickLoadingRole] =
    useState<DevAccountRole | null>(null);
  const [localErrorKey, setLocalErrorKey] = useState<TranslationKey | null>(
    null,
  );

  const canSubmit =
    email.trim().length > 0 && password.length > 0 && !authLoading;
  const showBiometricBtn =
    Platform.OS !== "web" && biometricEnabled && hasBiometricSession;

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

  const handleBiometricLogin = async () => {
    setLocalErrorKey(null);
    const ok = await loginWithBiometric(
      t("biometric.promptTitle"),
      t("common.cancel"),
    );
    if (ok) {
      router.replace("/" as Href);
    }
  };

  const handleQuickLogin = async (
    devEmail: string,
    devPassword: string,
    role: DevAccountRole,
  ) => {
    if (authLoading) return;
    clearAuthError();
    setLocalErrorKey(null);
    setEmail(devEmail);
    setPassword(devPassword);
    setQuickLoadingRole(role);
    try {
      const ok = await login({ email: devEmail.trim(), password: devPassword });
      if (ok) {
        router.replace("/" as Href);
      }
    } finally {
      setQuickLoadingRole(null);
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
            {reset === "1" ? (
              <View style={[styles.successBox, { flexDirection: rowDirection }]}>
                <CheckCircle2 size={18} color={THEME.colors.primary} />
                <Text style={[styles.successText, { textAlign }]}>
                  {t("auth.resetSuccessBanner")}
                </Text>
              </View>
            ) : null}

            {activeErrorKey ? (
              <View style={styles.errorBox}>
                <Text style={[styles.errorText, { textAlign }]}>
                  {t(activeErrorKey)}
                </Text>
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
              <Pressable
                style={styles.forgotLinkWrap}
                onPress={() => {
                  clearAuthError();
                  setLocalErrorKey(null);
                  const clean = email.trim();
                  router.push(
                    (clean
                      ? `/forgot-password?email=${encodeURIComponent(clean)}`
                      : "/forgot-password") as Href,
                  );
                }}
                hitSlop={6}
              >
                <Text style={[styles.forgotLink, { textAlign }]}>
                  {t("auth.forgotPasswordLink")}
                </Text>
              </Pressable>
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

            {showBiometricBtn ? (
              <Pressable
                style={({ pressed }) => [
                  styles.biometricBtn,
                  { flexDirection: rowDirection },
                  pressed && styles.biometricBtnPressed,
                ]}
                disabled={authLoading}
                onPress={() => void handleBiometricLogin()}
                accessibilityRole="button"
              >
                <View style={styles.biometricIconCircle}>
                  <Fingerprint size={24} color={THEME.colors.primary} />
                </View>
                <View style={styles.biometricTextCol}>
                  <Text style={[styles.biometricTitle, { textAlign }]}>
                    {t("biometric.loginWithBiometric")}
                  </Text>
                  {biometricAccountEmail ? (
                    <Text
                      style={[styles.biometricSub, { textAlign }]}
                      numberOfLines={1}
                    >
                      {t("biometric.loginWithBiometricSub", {
                        email: biometricAccountEmail,
                      })}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            ) : null}

            <DevQuickFillBar
              disabled={authLoading}
              loadingRole={quickLoadingRole}
              onSelect={(devEmail, devPassword, role) => {
                void handleQuickLogin(devEmail, devPassword, role);
              }}
            />
          </View>

          {/* Continue as Guest */}
          <Pressable
            style={({ pressed }) => [
              styles.guestCard,
              pressed && styles.guestCardPressed,
            ]}
            onPress={() => {
              clearAuthError();
              setLocalErrorKey(null);
              enterGuestMode();
            }}
            accessibilityRole="button"
          >
            <View style={[styles.guestTitleRow, { flexDirection: rowDirection }]}>
              <UserRound size={17} color={THEME.colors.text} />
              <Text style={styles.guestTitle}>{t("auth.continueAsGuest")}</Text>
            </View>
            <Text style={styles.guestHint}>{t("auth.continueAsGuestHint")}</Text>
          </Pressable>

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
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    paddingHorizontal: 18,
    paddingVertical: 9,
    minHeight: 38,
    borderRadius: THEME.radius.full,
    ...THEME.shadows.small,
  },
  langText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 22,
    paddingHorizontal: 6,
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
  successBox: {
    alignItems: "center",
    gap: 10,
    backgroundColor: "#E7F5EF",
    borderWidth: 1,
    borderColor: "#B7DFD1",
    borderRadius: THEME.radius.sm,
    padding: 12,
  },
  successText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#035246",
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
  },
  field: {
    gap: 8,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13.5,
    lineHeight: 22,
    color: THEME.colors.text,
  },
  forgotLinkWrap: {
    paddingVertical: 2,
  },
  forgotLink: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 20,
    color: THEME.colors.primary,
  },
  submitWrap: {
    marginTop: 4,
  },
  biometricBtn: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#EEF8F4",
    borderWidth: 1.5,
    borderColor: "#B5DFD1",
  },
  biometricBtnPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  biometricIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFE7DE",
    alignItems: "center",
    justifyContent: "center",
  },
  biometricTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  biometricTitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    lineHeight: 24,
    color: "#035246",
  },
  biometricSub: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
  },
  guestCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DFDBD0",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: "center",
    gap: 4,
    ...THEME.shadows.small,
  },
  guestCardPressed: {
    opacity: 0.86,
  },
  guestTitleRow: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  guestTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    lineHeight: 24,
    paddingHorizontal: 6,
    color: THEME.colors.text,
  },
  guestHint: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11.5,
    lineHeight: 19,
    color: THEME.colors.textSecondary,
    textAlign: "center",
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
