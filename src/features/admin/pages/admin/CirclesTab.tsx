import { Pressable, Text, View } from "react-native";
import { router, type Href } from "expo-router";
import {
  BookOpen,
  Calendar,
  GraduationCap,
  Link2,
  PauseCircle,
  PlayCircle,
  Users,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { scheduleRangeLabel, type Circle } from "@/constants/circles";
import { useTranslation } from "@/context/SettingsContext";

import { styles } from "./styles";

type Props = {
  circles: Circle[];
  isCircleActive: (c: Circle) => boolean;
  onToggleActive: (c: Circle) => void;
};

export default function CirclesTab({
  circles,
  isCircleActive,
  onToggleActive,
}: Props) {
  const { t, formatDigits } = useTranslation();
  return (
    <View style={styles.list}>
      {circles.map((circle) => {
        const active = isCircleActive(circle);
        const enrolled = circle.enrolledStudents ?? 0;
        const percent = Math.min(
          100,
          Math.round((enrolled / circle.maxStudents) * 100),
        );
        const isFull = enrolled >= circle.maxStudents;

        return (
          <View key={circle.id} style={styles.card}>
            <View style={styles.cardTopRow}>
              <View
                style={[
                  styles.statusPill,
                  active ? styles.statusActive : styles.statusPaused,
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: active ? THEME.colors.primary : "#C0392B" },
                  ]}
                />
                <Text
                  style={[
                    styles.statusPillText,
                    { color: active ? THEME.colors.primary : "#9B2C2C" },
                  ]}
                >
                  {active ? t("admin.statusRunning") : t("admin.statusPaused")}
                </Text>
              </View>
              <Text style={styles.circleId}>{`ID: ${circle.id}`}</Text>
            </View>

            <Pressable
              onPress={() => router.push(`/circle-details/${circle.id}` as Href)}
            >
              <Text style={styles.circleTitle}>{circle.title}</Text>
            </Pressable>

            <View style={styles.metaRow}>
              <GraduationCap size={14} color={THEME.colors.textSecondary} />
              <Text style={styles.metaText}>
                {`${circle.teacherRole}: ${circle.teacherName}`}
              </Text>
            </View>

            <View style={styles.metaRow}>
              <Calendar size={14} color={THEME.colors.gold} />
              <Text style={styles.metaText}>{scheduleRangeLabel(circle)}</Text>
            </View>

            <View style={styles.metaRow}>
              <Link2
                size={14}
                color={
                  circle.meetingUrl
                    ? THEME.colors.primary
                    : THEME.colors.textSecondary
                }
              />
              <Text style={styles.metaText}>
                {circle.meetingUrl
                  ? t("admin.platformLinkReady", { platform: circle.meetingPlatform })
                  : t("admin.platformNoLink", { platform: circle.meetingPlatform })}
              </Text>
            </View>

            <View style={styles.occupancyBox}>
              <View style={styles.occupancyRow}>
                <View style={styles.occupancyLabelGroup}>
                  <Users size={14} color={THEME.colors.primary} />
                  <Text style={styles.occupancyText}>
                    {t("admin.studentsFraction", {
                      enrolled: formatDigits(enrolled),
                      max: formatDigits(circle.maxStudents),
                    })}
                  </Text>
                  {isFull ? (
                    <Text style={styles.fullChip}>{t("admin.filterFull")}</Text>
                  ) : null}
                </View>
                <Text style={styles.occupancyPercent}>
                  {`${formatDigits(percent)}%`}
                </Text>
              </View>

              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${percent}%`,
                      backgroundColor: isFull
                        ? "#C9A24D"
                        : THEME.colors.primary,
                    },
                  ]}
                />
              </View>
            </View>

            <View style={styles.actionsRow}>
              <Pressable
                style={[
                  styles.toggleBtn,
                  active ? styles.pauseBtn : styles.activateBtn,
                ]}
                onPress={() => onToggleActive(circle)}
              >
                {active ? (
                  <PauseCircle size={15} color="#9B2C2C" />
                ) : (
                  <PlayCircle size={15} color={THEME.colors.primary} />
                )}
                <Text
                  style={[
                    styles.toggleBtnText,
                    { color: active ? "#9B2C2C" : THEME.colors.primary },
                  ]}
                >
                  {active ? t("admin.pauseCircle") : t("admin.activateCircle")}
                </Text>
              </Pressable>

              <Pressable
                style={styles.detailsBtn}
                onPress={() =>
                  router.push(`/circle-details/${circle.id}` as Href)
                }
              >
                <BookOpen size={14} color={THEME.colors.textSecondary} />
                <Text style={styles.detailsBtnText}>{t("circles.detailsBtn")}</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      {circles.length === 0 ? (
        <Text style={styles.emptyText}>{t("admin.emptyFilteredCircles")}</Text>
      ) : null}
    </View>
  );
}
