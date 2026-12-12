import { useEffect, useMemo, useRef, useState } from "react";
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
  Sparkles,
  User,
  UserRound,
} from "lucide-react-native";
import { router, type Href } from "expo-router";

import AppButton from "@/shared/ui/AppButton";
import AppDropdown from "@/shared/ui/AppDropdown";
import AppInput from "@/shared/ui/AppInput";
import AppPhoneInput from "@/shared/ui/AppPhoneInput";
import {
  DEFAULT_COUNTRY,
  findCountryByIsoCode,
  formatE164Phone,
  isValidPhoneForCountry,
  type CountryOption,
} from "@/constants/countries";
import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { usePrayerTimes } from "@/context/PrayerTimesContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { validateRegisterForm } from "@/utils/validation";

export default function RegisterScreen() {
  const { t, locale, setLocale, textAlign, writingDirection, rowDirection } =
    useTranslation();
  const {
    register,
    enterGuestMode,
    authLoading,
    authErrorKey,
    clearAuthError,
  } = useAuth();
  const { authContainer } = useResponsive();
  const { location, refreshLocationAndTimes } = usePrayerTimes();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [manualCountry, setManualCountry] = useState<CountryOption | null>(null);
  const [phoneLocal, setPhoneLocal] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [localErrorKey, setLocalErrorKey] = useState<TranslationKey | null>(
    null,
  );
  const geoRequestedRef = useRef(false);

  // Request device location once if not yet resolved so both country flag & prayer times use real GPS coordinates
  useEffect(() => {
    if (geoRequestedRef.current) return;
    if (location.isFallback || !location.countryCode) {
      geoRequestedRef.current = true;
      void refreshLocationAndTimes();
    }
  }, [location.countryCode, location.isFallback, refreshLocationAndTimes]);

  const detectedCountry = useMemo(
    () => findCountryByIsoCode(location.countryCode),
    [location.countryCode],
  );
  const country = manualCountry ?? detectedCountry ?? DEFAULT_COUNTRY;

  const roleOptions = [
    { label: t("auth.roleStudent"), value: "student" },
    { label: t("auth.roleTeacher"), value: "teacher" },
  ];

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length > 0 &&
    !authLoading;

  const handleRegister = async () => {
    const errKey = validateRegisterForm(name, email, password);
    if (errKey) {
      setLocalErrorKey(errKey);
      return;
    }
    if (
      phoneLocal.trim().length > 0 &&
      !isValidPhoneForCountry(country, phoneLocal)
    ) {
      setLocalErrorKey("phone.invalidPhone");
      return;
    }
    setLocalErrorKey(null);
    const e164Phone = formatE164Phone(country, phoneLocal);
    const ok = await register({
      name: name.trim(),
      email: email.trim(),
      ...(e164Phone ? { phone: e164Phone } : {}),
      password,
      role,
      locale,
    });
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
          <View style={styles.topBar}>
            <Pressable
              style={styles.langPill}
              onPress={() => setLocale(locale === "ar" ? "en" : "ar")}
            >
              <Globe size={14} color={THEME.colors.primary} />
              <Text style={styles.langText} numberOfLines={1}>
                {locale === "ar" ? "English" : "العربية"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.brandBlock}>
            <View style={styles.logoCard}>
              <Image
                source={require("../../assets/images/trtel_logo (1).png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>{t("auth.registerTitle")}</Text>
            <Text style={styles.subtitle}>{t("auth.registerSubtitle")}</Text>
          </View>

          <View style={styles.formCard}>
            {activeErrorKey ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{t(activeErrorKey)}</Text>
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={[styles.label, { textAlign, writingDirection }]}>
                {t("auth.nameLabel")}
              </Text>
              <AppInput
                value={name}
                onChangeText={(v) => {
                  clearAuthError();
                  setLocalErrorKey(null);
                  setName(v);
                }}
                placeholder={t("auth.namePlaceholder")}
                icon={<User size={18} color={THEME.colors.primary} />}
              />
            </View>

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
                {t("phone.label")}
              </Text>
              <AppPhoneInput
                country={country}
                onSelectCountry={setManualCountry}
                value={phoneLocal}
                onChangeText={(v) => {
                  clearAuthError();
                  setLocalErrorKey(null);
                  setPhoneLocal(v);
                }}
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

            <View style={styles.field}>
              <Text style={styles.label}>{t("auth.roleLabel")}</Text>
              <AppDropdown
                value={role}
                options={roleOptions}
                placeholder={t("auth.roleLabel")}
                onSelect={(v) =>
                  setRole(v === "teacher" ? "teacher" : "student")
                }
                icon={<Sparkles size={18} color={THEME.colors.primary} />}
              />
            </View>

            <View style={styles.submitWrap}>
              <AppButton
                title={t("auth.registerButton")}
                onPress={() => void handleRegister()}
                disabled={!canSubmit}
                loading={authLoading}
                icon={<ArrowLeft size={18} color="#FFFFFF" />}
              />
            </View>
          </View>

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

          <Pressable
            style={styles.switchCard}
            onPress={() => {
              clearAuthError();
              setLocalErrorKey(null);
              router.replace("/login" as Href);
            }}
          >
            <Text style={styles.switchLink}>{t("auth.hasAccount")}</Text>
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
    paddingTop: 12,
    paddingBottom: 32,
    gap: 16,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
    minHeight: 36,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: THEME.radius.full,
    ...THEME.shadows.small,
  },
  langText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 20,
    color: THEME.colors.primary,
  },
  brandBlock: {
    width: "100%",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
  },
  logoCard: {
    width: 172,
    height: 82,
    borderRadius: 22,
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
    fontSize: 22,
    lineHeight: 34,
    color: THEME.colors.text,
    textAlign: "center",
  },
  subtitle: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 21,
    color: "#4A5D57",
    textAlign: "center",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E8E4D8",
    padding: 20,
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
    gap: 6,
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
  guestCard: {
    width: "100%",
    minHeight: 54,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DFDBD0",
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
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
    flexWrap: "wrap",
    gap: 8,
  },
  guestTitle: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13.5,
    lineHeight: 22,
    color: THEME.colors.text,
    textAlign: "center",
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
    width: "100%",
    minHeight: 50,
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
});
