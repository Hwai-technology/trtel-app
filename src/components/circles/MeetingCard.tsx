import { useState } from "react";
import { View, Text, Pressable, Linking, StyleSheet } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Check, Clock, Info, Link2, LogIn, Radio, Video } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import AppButton from "../ui/AppButton";

type MeetingCardProps = {
  platform: string;
  url?: string;
  next: { dayLabel: string; timeLabel: string } | null;
};

export default function MeetingCard({ platform, url, next }: MeetingCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    if (!url) return;
    await Clipboard.setStringAsync(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <View style={styles.card}>
      {/* الخط الذهبي فوق */}
      <View style={styles.accent} />

      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBox}>
            <Video size={20} color="#FFFFFF" />
          </View>

          <View style={styles.titles}>
            <Text style={styles.title}>رابط اللقاء</Text>
            <Text style={styles.subtitle}>غرفة التسميع والتوجيه المباشر</Text>
          </View>
        </View>

        <View style={styles.platformChip}>
          <Radio size={12} color={THEME.colors.textSecondary} />
          <Text style={styles.platformText}>{`منصة ${platform}`}</Text>
        </View>
      </View>

      {url ? (
        <>
          {next && (
            <View style={styles.next}>
              <Clock size={18} color={THEME.colors.primary} />
              <Text style={styles.nextText}>
                {"اللقاء القادم يبدأ "}
                <Text style={styles.nextStrong}>{next.dayLabel}</Text>
                {" الساعة "}
                <Text style={styles.nextStrong}>{next.timeLabel}</Text>
              </Text>
            </View>
          )}

          <AppButton
            title="الانضمام إلى اللقاء"
            iconPosition="right"
            icon={<LogIn size={18} color="#FFFFFF" />}
            onPress={() => Linking.openURL(url)}
          />

          <Pressable style={styles.copyLink} onPress={handleCopyLink}>
            {copied ? (
              <Check size={16} color={THEME.colors.primary} />
            ) : (
              <Link2 size={16} color={THEME.colors.primary} />
            )}
            <Text style={styles.copyLinkText}>{copied ? "تم نسخ الرابط" : "نسخ رابط اللقاء"}</Text>
          </Pressable>
        </>
      ) : (
        <View style={styles.empty}>
          <Info size={16} color={THEME.colors.textSecondary} />
          <Text style={styles.emptyText}>
            لم يُضف رابط اللقاء بعد، وسيظهر هنا فور إضافته من المعلّم.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 16,
    paddingTop: 20,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  accent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "#D9BF8C",
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: THEME.colors.primary,
  },
  titles: {
    alignItems: "flex-end",
    gap: 2,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
  },
  subtitle: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  platformChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: "#F0EEE5",
    borderWidth: 1,
    borderColor: "#E3DFD2",
  },
  platformText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  next: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#E4F3EC",
    borderWidth: 1,
    borderColor: "#CFE6DC",
  },
  nextText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  nextStrong: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.text,
  },
  copyLink: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#F3F1E8",
  },
  copyLinkText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
  empty: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#F3F1E8",
  },
  emptyText: {
    flex: 1,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
});