import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import {
  LessonStatus,
  TERMINAL_LESSON_STATUSES,
  type LessonSessionDto,
} from "@/features/live-lessons/contracts";
import { Check, Copy, ExternalLink, Radio, Video } from "lucide-react-native";

import { openSafeHttpsUrl } from "@/core/security/safeUrl";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import type { LessonConnectionState } from "../websocket/lesson-ws-client";
import { layoutStyles as styles } from "./styles";

interface LessonHeroCardProps {
  session: LessonSessionDto;
  connectionState: LessonConnectionState;
}

export default function LessonHeroCard({
  session,
  connectionState,
}: LessonHeroCardProps) {
  const { t, rowDirection, textAlign } = useTranslation();
  const [copiedMeet, setCopiedMeet] = useState(false);

  const isActive = session.status === LessonStatus.ACTIVE;
  const isPaused = session.status === LessonStatus.PAUSED;
  const isEnded = TERMINAL_LESSON_STATUSES.includes(session.status);

  const handleCopy = async () => {
    if (!session.meetingUrl) return;
    await Clipboard.setStringAsync(session.meetingUrl);
    setCopiedMeet(true);
    setTimeout(() => setCopiedMeet(false), 1600);
  };

  return (
    <View style={styles.heroCard}>
      <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
        <View
          style={[
            styles.badge,
            isActive
              ? styles.badgeLive
              : isPaused
                ? styles.badgePaused
                : styles.badgeCompleted,
            { flexDirection: rowDirection },
          ]}
        >
          <Radio size={13} color={isActive ? "#FFFFFF" : THEME.colors.text} />
          <Text style={isActive ? styles.badgeTextLight : styles.badgeTextDark}>
            {t(`lesson.status.${session.status}` as TranslationKey)}
          </Text>
        </View>

        <View
          style={[styles.badge, styles.badgeLive, { flexDirection: rowDirection }]}
        >
          <Text style={styles.badgeTextLight}>
            {t(`lesson.connection.${connectionState}` as TranslationKey)}
          </Text>
        </View>
      </View>

      <Text style={[styles.heroTitle, { textAlign }]}>
        {session.circleTitle}
      </Text>
      <Text style={[styles.heroSubtitle, { textAlign }]}>
        {session.teacherName}
      </Text>

      {!isEnded && session.meetingUrl ? (
        <View style={styles.meetBox}>
          <View style={[styles.rowCenter, { flexDirection: rowDirection }]}>
            <Video size={16} color="#FFFFFF" />
            <Text style={styles.badgeTextLight}>
              {t("lesson.meetLinkTitle")}
            </Text>
          </View>
          <Text
            style={[styles.meetUrlText, { textAlign: "left" }]}
            numberOfLines={1}
          >
            {session.meetingUrl}
          </Text>
          <View style={[styles.meetActions, { flexDirection: rowDirection }]}>
            <Pressable
              style={[styles.meetBtnPrimary, { flexDirection: rowDirection }]}
              onPress={() => void openSafeHttpsUrl(session.meetingUrl)}
            >
              <ExternalLink size={14} color={THEME.colors.primary} />
              <Text style={styles.meetBtnPrimaryText}>
                {t("lesson.openMeetBtn")}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.meetBtnGhost, { flexDirection: rowDirection }]}
              onPress={() => void handleCopy()}
            >
              {copiedMeet ? (
                <Check size={14} color="#FFFFFF" />
              ) : (
                <Copy size={14} color="#FFFFFF" />
              )}
              <Text style={styles.meetBtnGhostText}>
                {copiedMeet ? t("lesson.copiedMeet") : t("lesson.copyMeetBtn")}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
