import { Pressable, StyleSheet, Text, View } from "react-native";
import { BookOpen, ExternalLink, Globe, Sparkles } from "lucide-react-native";

import { openSafeHttpsUrl } from "@/core/security/safeUrl";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { ISLAMIC_CONTENT_PARTNERS } from "@/features/settings/constants/partners";

export default function AboutPartnersSection() {
  const { t, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
        {t("about.partnersTitle")}
      </Text>
      <Text style={[styles.sectionIntro, { textAlign, writingDirection }]}>
        {t("about.partnersIntro")}
      </Text>

      <View style={styles.thanksBanner}>
        <View style={[styles.thanksHeader, { flexDirection: rowDirection }]}>
          <Sparkles size={15} color="#9A6B2F" />
          <Text style={[styles.thanksBadge, { textAlign, writingDirection }]}>
            {t("about.partnerThanksBadge")}
          </Text>
        </View>
        <Text style={[styles.thanksBody, { textAlign, writingDirection }]}>
          {t("about.partnerThanksBody")}
        </Text>
      </View>

      <View style={styles.charterBanner}>
        <Text style={[styles.charterTitle, { textAlign, writingDirection }]}>
          {t("about.partnerCharterTitle")}
        </Text>
        <Text style={[styles.charterBody, { textAlign, writingDirection }]}>
          {t("about.partnerCharterBody")}
        </Text>
      </View>

      {ISLAMIC_CONTENT_PARTNERS.map((partner) => {
        const Icon = partner.id === "islamhouse-github" ? Globe : BookOpen;
        return (
          <Pressable
            key={partner.id}
            style={[styles.card, { flexDirection: rowDirection }]}
            onPress={() => void openSafeHttpsUrl(partner.url)}
          >
            <View style={[styles.iconBox, { backgroundColor: partner.tint }]}>
              <Icon size={20} color={partner.color} />
            </View>

            <View style={[styles.texts, { alignItems: alignStart }]}>
              <Text style={[styles.name, { textAlign, writingDirection }]}>
                {t(partner.nameKey)}
              </Text>
              <Text
                style={[
                  styles.role,
                  { color: partner.color, textAlign, writingDirection },
                ]}
              >
                {t(partner.roleKey)}
              </Text>
              <Text style={[styles.desc, { textAlign, writingDirection }]}>
                {t(partner.descriptionKey)}
              </Text>
              <View style={[styles.linkRow, { flexDirection: rowDirection }]}>
                <ExternalLink size={12} color={THEME.colors.primary} />
                <Text style={styles.linkText}>{partner.displayUrl}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  sectionTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 17,
    lineHeight: 26,
    color: THEME.colors.text,
  },
  sectionIntro: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 21,
    color: "#4A5D57",
  },
  thanksBanner: {
    backgroundColor: "#FBF7EA",
    borderWidth: 1,
    borderColor: "#E8DFC0",
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  thanksHeader: {
    alignItems: "center",
    gap: 6,
  },
  thanksBadge: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#8A5A24",
  },
  thanksBody: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#5C4720",
  },
  charterBanner: {
    backgroundColor: "#EEF6F3",
    borderWidth: 1,
    borderColor: "#CBE3DA",
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  charterTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#045C4E",
  },
  charterBody: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#2C4C44",
  },
  card: {
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8E4D8",
    padding: 14,
    ...THEME.shadows.small,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    lineHeight: 22,
    color: THEME.colors.text,
  },
  role: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    lineHeight: 19,
  },
  desc: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12.5,
    lineHeight: 20,
    color: "#4A5D57",
  },
  linkRow: {
    alignItems: "center",
    gap: 5,
    marginTop: 4,
  },
  linkText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11.5,
    color: THEME.colors.primary,
  },
});
