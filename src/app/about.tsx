import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Code2, Heart, Lightbulb, Palette, Sparkles } from "lucide-react-native";

import AppBar from "@/shared/ui/AppBar";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import AboutPartnersSection from "@/features/settings/components/AboutPartnersSection";
import { useResponsive } from "@/hooks/useResponsive";
import { getCurrentAppVersion } from "@/services/api/versionApi";

const logo = (
  <Image
    source={require("../assets/images/trtel_logo (1).png")}
    style={{ width: "100%", height: "100%" }}
    resizeMode="contain"
  />
);

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const { contentContainer } = useResponsive();
  const { t, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();

  const team = [
    {
      id: "sami",
      name: t("about.samiName"),
      role: t("about.samiRole"),
      bio: t("about.samiBio"),
      icon: Lightbulb,
      tint: "#FBF1D9",
      color: "#9A6B2F",
    },
    {
      id: "ahmet",
      name: t("about.ahmetName"),
      role: t("about.ahmetRole"),
      bio: t("about.ahmetBio"),
      icon: Code2,
      tint: "#DFF0F6",
      color: "#1E5F74",
    },
    {
      id: "halima",
      name: t("about.halimaName"),
      role: t("about.halimaRole"),
      bio: t("about.halimaBio"),
      icon: Palette,
      tint: "#E3F2ED",
      color: THEME.colors.primary,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("about.title")}
        subtitle={t("about.subtitle")}
        logo={logo}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          contentContainer,
          { paddingBottom: insets.bottom + 32 },
        ]}
      >
        {/* Hero Brand Card */}
        <View style={styles.heroCard}>
          <View style={styles.logoWrap}>
            <Image
              source={require("../assets/images/trtel_logo (1).png")}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.visionTitle}>{t("about.visionTitle")}</Text>
          <Text style={styles.visionBody}>{t("about.visionBody")}</Text>
          <View style={styles.versionPill}>
            <Sparkles size={12} color="#C9A24D" />
            <Text style={styles.versionText}>
              {t("about.versionLabel", { version: getCurrentAppVersion() })}
            </Text>
          </View>
        </View>

        {/* Credits Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
            {t("about.creditsTitle")}
          </Text>
          <Text style={[styles.sectionIntro, { textAlign, writingDirection }]}>
            {t("about.creditsIntro")}
          </Text>

          {team.map((member) => {
            const Icon = member.icon;
            return (
              <View
                key={member.id}
                style={[styles.memberCard, { flexDirection: rowDirection }]}
              >
                <View style={[styles.memberIcon, { backgroundColor: member.tint }]}>
                  <Icon size={22} color={member.color} />
                </View>
                <View style={[styles.memberTexts, { alignItems: alignStart }]}>
                  <Text style={[styles.memberName, { textAlign, writingDirection }]}>
                    {member.name}
                  </Text>
                  <Text
                    style={[
                      styles.memberRole,
                      { color: member.color, textAlign, writingDirection },
                    ]}
                  >
                    {member.role}
                  </Text>
                  <Text style={[styles.memberBio, { textAlign, writingDirection }]}>
                    {member.bio}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Islamic Content Partners & API Sources */}
        <AboutPartnersSection />

        {/* Closing Dua Card */}
        <View style={styles.duaCard}>
          <Heart size={20} color="#C9A24D" fill="#C9A24D" />
          <Text style={styles.duaText}>{t("about.duaFooter")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.background },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 20 },
  heroCard: {
    backgroundColor: "#0B5A4A",
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    gap: 12,
    ...THEME.shadows.medium,
  },
  logoWrap: {
    width: 150,
    height: 76,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoImg: { width: "100%", height: "100%" },
  visionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    lineHeight: 28,
    color: "#FFFFFF",
    textAlign: "center",
  },
  visionBody: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13.5,
    lineHeight: 22,
    color: "#E4F4EE",
    textAlign: "center",
  },
  versionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.14)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: THEME.radius.full,
  },
  versionText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11.5,
    color: "#FFFFFF",
  },
  section: { gap: 12 },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    lineHeight: 26,
    color: THEME.colors.text,
    textAlign: "right",
  },
  sectionIntro: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 21,
    color: "#4A5D57",
    textAlign: "right",
  },
  memberCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8E4D8",
    padding: 16,
    ...THEME.shadows.small,
  },
  memberIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  memberTexts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 3,
  },
  memberName: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    lineHeight: 24,
    color: THEME.colors.text,
  },
  memberRole: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12.5,
    lineHeight: 20,
  },
  memberBio: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#4A5D57",
    textAlign: "right",
  },
  duaCard: {
    backgroundColor: "#FBF7EA",
    borderWidth: 1,
    borderColor: "#E8DFC0",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    gap: 10,
  },
  duaText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 13.5,
    lineHeight: 22,
    color: "#5C4720",
    textAlign: "center",
  },
});
