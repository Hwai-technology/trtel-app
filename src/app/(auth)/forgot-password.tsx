import { useEffect, useState } from "react";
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
  Check,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Send,
} from "lucide-react-native";
import { router, useLocalSearchParams, type Href } from "expo-router";

import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import AppInput from "@/shared/ui/AppInput";
import AppOtpInput from "@/shared/ui/AppOtpInput";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import {
  forgotPasswordRequest,
  resetPasswordRequest,
} from "@/services/api/authApi";
import { classifyErrorKey } from "@/services/networkErrors";
import { isValidEmail } from "@/utils/validation";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SEC = 45;

export default function ForgotPasswordScreen() {
  const { email: initialEmail } = useLocalSearchParams<{ email?: string }>();
  const { t, locale, textAlign, writingDirection, rowDirection, formatDigits } =
    useTranslation();
  const { authContainer } = useResponsive();

  const [step, setStep] = useState<"email" | "reset">("email");
  const [email, setEmail] = useState(() => initialEmail ?? "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSendCode = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setErrorKey("auth.invalidEmail");
      return;
    }

    setLoading(true);
    setErrorKey(null);
    try {
      await forgotPasswordRequest(cleanEmail, locale);
      setEmail(cleanEmail);
      setStep("reset");
      setCooldown(RESEND_COOLDOWN_SEC);
    } catch (err) {
      setErrorKey(classifyErrorKey(err, "errors.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanCode = code.replace(/\D/g, "");
    if (cleanCode.length !== OTP_LENGTH) {
      setErrorKey("auth.resetCodeInvalid");
      return;
    }
    if (newPassword.length < 8) {
      setErrorKey("auth.passwordShort");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorKey("auth.passwordsMismatch");
      return;
    }

    setLoading(true);
    setErrorKey(null);
    try {
      await resetPasswordRequest({
        email: email.trim().toLowerCase(),
        code: cleanCode,
        newPassword,
        locale,
      });
      router.replace(
        `/login?reset=1&email=${encodeURIComponent(email.trim().toLowerCase())}` as Href,
      );
    } catch (err) {
      setErrorKey(classifyErrorKey(err, "auth.resetCodeInvalid"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <AppBar
        title={t("auth.forgotTitle")}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../assets/images/trtel_logo (1).png")}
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
          contentContainerStyle={[styles.scroll, authContainer]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <View style={styles.iconCircle}>
              <KeyRound size={26} color={THEME.colors.primary} />
            </View>
            <Text style={styles.title}>{t("auth.forgotTitle")}</Text>
            <Text style={styles.subtitle}>{t("auth.forgotSubtitle")}</Text>
          </View>

          <View style={styles.formCard}>
            {errorKey ? (
              <View style={styles.errorBox}>
                <Text style={[styles.errorText, { textAlign }]}>
                  {t(errorKey)}
                </Text>
              </View>
            ) : null}

            {step === "email" ? (
              <>
                <View style={styles.field}>
                  <Text style={[styles.label, { textAlign, writingDirection }]}>
                    {t("auth.emailLabel")}
                  </Text>
                  <AppInput
                    value={email}
                    onChangeText={(v) => {
                      setErrorKey(null);
                      setEmail(v);
                    }}
                    placeholder={t("auth.emailPlaceholder")}
                    keyboardType="email-address"
                    icon={<Mail size={18} color={THEME.colors.primary} />}
                  />
                </View>

                <AppButton
                  title={t("auth.forgotSendCode")}
                  onPress={() => void handleSendCode()}
                  disabled={email.trim().length === 0 || loading}
                  loading={loading}
                  icon={<Send size={17} color="#FFFFFF" />}
                />
              </>
            ) : (
              <>
                <View style={styles.infoBox}>
                  <Text style={[styles.infoText, { textAlign }]}>
                    {t("auth.forgotCodeSent")}
                  </Text>
                  <Text style={styles.emailPill}>{email}</Text>
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, { textAlign, writingDirection }]}>
                    {t("auth.resetCodeLabel")}
                  </Text>
                  <AppOtpInput
                    value={code}
                    onChange={(v) => {
                      setErrorKey(null);
                      setCode(v);
                    }}
                    length={OTP_LENGTH}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, { textAlign, writingDirection }]}>
                    {t("auth.newPasswordLabel")}
                  </Text>
                  <AppInput
                    value={newPassword}
                    onChangeText={(v) => {
                      setErrorKey(null);
                      setNewPassword(v);
                    }}
                    placeholder={t("auth.newPasswordPlaceholder")}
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

                <View style={styles.field}>
                  <Text style={[styles.label, { textAlign, writingDirection }]}>
                    {t("auth.confirmPasswordLabel")}
                  </Text>
                  <AppInput
                    value={confirmPassword}
                    onChangeText={(v) => {
                      setErrorKey(null);
                      setConfirmPassword(v);
                    }}
                    placeholder={t("auth.confirmPasswordPlaceholder")}
                    secureTextEntry={!showPassword}
                    icon={<Lock size={18} color={THEME.colors.primary} />}
                  />
                </View>

                <AppButton
                  title={t("auth.resetSubmitBtn")}
                  onPress={() => void handleResetPassword()}
                  disabled={
                    code.replace(/\D/g, "").length !== OTP_LENGTH ||
                    newPassword.length < 8 ||
                    confirmPassword.length < 8 ||
                    loading
                  }
                  loading={loading}
                  icon={<Check size={18} color="#FFFFFF" />}
                />

                <View
                  style={[styles.resendBar, { flexDirection: rowDirection }]}
                >
                  {cooldown > 0 ? (
                    <View
                      style={[
                        styles.resendRowInner,
                        { flexDirection: rowDirection },
                      ]}
                    >
                      <Clock size={14} color={THEME.colors.textSecondary} />
                      <Text style={styles.resendMuted}>
                        {`${t("auth.otpResendAfter")} ${formatDigits(cooldown)}s`}
                      </Text>
                    </View>
                  ) : (
                    <Pressable
                      disabled={loading}
                      onPress={() => void handleSendCode()}
                    >
                      <Text style={styles.resendLink}>
                        {t("auth.otpResendLink")}
                      </Text>
                    </Pressable>
                  )}

                  <Pressable
                    onPress={() => {
                      setErrorKey(null);
                      setCode("");
                      setStep("email");
                    }}
                  >
                    <Text style={styles.changeEmailLink}>
                      {t("auth.changeEmail")}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>

          <Pressable
            style={styles.backBtn}
            onPress={() => router.replace("/login" as Href)}
          >
            <Text style={styles.backLink}>{t("auth.backToLogin")}</Text>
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
    paddingTop: 18,
    paddingBottom: 32,
    gap: 16,
  },
  headerBlock: {
    width: "100%",
    alignItems: "center",
    gap: 8,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#E4F2ED",
    borderWidth: 1,
    borderColor: "#C5E2D8",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 22,
    lineHeight: 35,
    color: THEME.colors.text,
    textAlign: "center",
  },
  subtitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13.5,
    lineHeight: 22,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E8E4D8",
    padding: 18,
    gap: 16,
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
  },
  infoBox: {
    backgroundColor: "#EEF8F4",
    borderWidth: 1,
    borderColor: "#C6E3D8",
    borderRadius: THEME.radius.sm,
    padding: 12,
    gap: 6,
  },
  infoText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#035246",
  },
  emailPill: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: THEME.colors.primary,
    textAlign: "center",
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
  resendBar: {
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 4,
  },
  resendRowInner: {
    alignItems: "center",
    gap: 6,
  },
  resendMuted: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 19,
    color: THEME.colors.textSecondary,
  },
  resendLink: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    lineHeight: 20,
    color: THEME.colors.primary,
    textDecorationLine: "underline",
  },
  changeEmailLink: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12.5,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
    textDecorationLine: "underline",
  },
  backBtn: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 10,
  },
  backLink: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13.5,
    lineHeight: 22,
    color: THEME.colors.primary,
    textAlign: "center",
  },
});
