import { useState } from "react";
import { View, Text, Pressable, Linking, StyleSheet } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Check, Clock, Info, Link2, LogIn, Radio, Video } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import AppButton from "../../ui/AppButton";

import { styles } from "./styles";

type MeetingCardProps = {
  platform: string;
  url?: string;
  next: { dayLabel: string; timeLabel: string } | null;
};

export default function MeetingCard({ platform, url, next }: MeetingCardProps) {
  const { t } = useTranslation();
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
            <Text style={styles.title}>{t("circles.meetingLinkTitle")}</Text>
            <Text style={styles.subtitle}>{t("circles.meetingLinkSubtitle")}</Text>
          </View>
        </View>

        <View style={styles.platformChip}>
          <Radio size={12} color={THEME.colors.textSecondary} />
          <Text style={styles.platformText}>
            {t("circles.platformLabel", { platform })}
          </Text>
        </View>
      </View>

      {url ? (
        <>
          {next && (
            <View style={styles.next}>
              <Clock size={18} color={THEME.colors.primary} />
              <Text style={styles.nextText}>
                {t("circles.nextMeetingStarts")}
                <Text style={styles.nextStrong}>{next.dayLabel}</Text>
                {t("circles.atTime")}
                <Text style={styles.nextStrong}>{next.timeLabel}</Text>
              </Text>
            </View>
          )}

          <AppButton
            title={t("circles.joinMeeting")}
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
            <Text style={styles.copyLinkText}>
              {copied ? t("circles.linkCopied") : t("circles.copyMeetingLink")}
            </Text>
          </Pressable>
        </>
      ) : (
        <View style={styles.empty}>
          <Info size={16} color={THEME.colors.textSecondary} />
          <Text style={styles.emptyText}>{t("circles.noMeetingLink")}</Text>
        </View>
      )}
    </View>
  );
}
