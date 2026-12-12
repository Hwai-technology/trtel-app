import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { CheckCircle2, Lock, LogIn, UserPlus } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "@/context/SettingsContext";
import { useResponsive } from "@/hooks/useResponsive";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";

const TAB_BAR_HEIGHT = 64;

export default function MaqraaGuestGate() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { exitGuestMode } = useAuth();
  const { t, rowDirection, textAlign } = useTranslation();

  const benefits = [
    t("auth.maqraaGuestBenefit1"),
    t("auth.maqraaGuestBenefit2"),
    t("auth.maqraaGuestBenefit3"),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.hubTitle")}
        subtitle={t("circles.hubSubtitle")}
        onBack={() => router.navigate("/" as Href)}
        logo={
          <Image
            source={require("../../../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          contentContainer,
          { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 28 },
        ]}
      >
        <View style={styles.card}>
          <View style={styles.lockCircle}>
            <Lock size={28} color={THEME.colors.primary} />
          </View>

          <Text style={styles.title}>{t("auth.maqraaGuestTitle")}</Text>
          <Text style={styles.subtitle}>{t("auth.maqraaGuestSubtitle")}</Text>

          <View style={styles.benefitsBox}>
            {benefits.map((item, idx) => (
              <View
                key={idx}
                style={[styles.benefitRow, { flexDirection: rowDirection }]}
              >
                <CheckCircle2 size={16} color={THEME.colors.primary} />
                <Text style={[styles.benefitText, { textAlign }]}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <AppButton
              title={t("auth.registerButton")}
              icon={<UserPlus size={18} color="#FFFFFF" />}
              onPress={() => exitGuestMode("register")}
            />
            <AppButton
              title={t("auth.loginButton")}
              variant="secondary-white"
              icon={<LogIn size={18} color={THEME.colors.primary} />}
              onPress={() => exitGuestMode("login")}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: "#E5E0D3",
    borderTopWidth: 4,
    borderTopColor: THEME.colors.primary,
    alignItems: "center",
    gap: 14,
    ...THEME.shadows.medium,
  },
  lockCircle: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "#E4F2ED",
    borderWidth: 1,
    borderColor: "#C3E2D7",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    width: "100%",
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 20,
    lineHeight: 30,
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
  benefitsBox: {
    width: "100%",
    backgroundColor: "#F6F8F7",
    borderWidth: 1,
    borderColor: "#DFECE7",
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  benefitRow: {
    alignItems: "flex-start",
    gap: 10,
  },
  benefitText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13,
    lineHeight: 21,
    color: THEME.colors.text,
  },
  actions: {
    width: "100%",
    gap: 10,
    marginTop: 6,
  },
});
