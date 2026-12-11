import { useCallback, useEffect, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useFocusEffect, useLocalSearchParams, type Href } from "expo-router";
import {
  ArrowLeftRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  Hourglass,
  Radio,
  Sparkle,
  Video,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  daysLabel,
  durationLabel,
  getCircle,
  nextMeeting,
  timeRangeShort,
} from "@/constants/circles";
import { useAuth } from "@/context/AuthContext";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import type { LessonSessionSnapshotDto } from "@/features/live-lessons/contracts";
import {
  fetchActiveLessonForCircleApi,
  startLessonApi,
} from "@/features/live-lessons/services/lesson-lifecycle.api";
import AppBar from "@/shared/ui/AppBar";
import AppButton from "@/shared/ui/AppButton";
import RouteStub from "@/features/azkar/components/RouteStub";
import DetailsCard from "@/features/circles/components/DetailsCard";
import ReferenceBar from "@/features/circles/components/ReferenceBar";
import MeetingCard from "@/features/circles/components/MeetingCard";
import MiniStat from "@/features/circles/components/MiniStat";

const GRAY = "#8A8F8C";
const ICON_COLOR = "#2F6F5C";
const GOLD = "#C9A24D";

import { styles } from "./styles";

export default function JoinedCircleScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, token, isAdmin, isTeacher } = useAuth();
  const { t, formatDigits } = useTranslation();
  const { getCircleById, getStatus } = useCircleRequests();
  const [activeLesson, setActiveLesson] =
    useState<LessonSessionSnapshotDto | null>(null);
  const [startingLesson, setStartingLesson] = useState(false);

  const circle = getCircleById(id) ?? getCircle(id);
  const canManageAsTeacher =
    Boolean(circle) &&
    (isAdmin || (isTeacher && (!circle?.createdBy || circle.createdBy === user?.id)));

  const loadActiveLesson = useCallback(async () => {
    if (!token || !circle) return;
    try {
      const snap = await fetchActiveLessonForCircleApi(token, circle.id);
      setActiveLesson(snap);
    } catch {
      setActiveLesson(null);
    }
  }, [circle, token]);

  useFocusEffect(
    useCallback(() => {
      void loadActiveLesson();
    }, [loadActiveLesson]),
  );

  const handleStartOrOpenLesson = async () => {
    if (!token || !circle || startingLesson) return;
    if (activeLesson) {
      router.push(`/lesson/${activeLesson.session.id}` as Href);
      return;
    }
    setStartingLesson(true);
    try {
      const snap = await startLessonApi(token, circle.id);
      setActiveLesson(snap);
      router.push(`/lesson/${snap.session.id}` as Href);
    } finally {
      setStartingLesson(false);
    }
  };

  if (!circle) return <RouteStub title={t("circles.circleNotFound")} />;

  if (!canManageAsTeacher && getStatus(circle) !== "accepted") {
    return (
      <RouteStub
        title={t("circles.notJoinedTitle")}
        info={t("circles.notJoinedInfo")}
        links={[
          {
            label: t("circles.viewCircleDetails"),
            href: `/circle-details/${circle.id}`,
          },
        ]}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.circleDetails")}
        onBack={() => router.back()}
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
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
      >
        <DetailsCard>
          <View style={styles.chipsRow}>
            <View style={styles.categoryChip}>
              <BookOpen size={14} color="#8A5A24" />
              <Text style={styles.categoryText}>{circle.category}</Text>
            </View>

            <View style={styles.joinedChip}>
              <BadgeCheck size={14} color={THEME.colors.primary} />
              <Text style={styles.joinedText}>
                {isAdmin
                  ? t("circles.statusAdmin")
                  : canManageAsTeacher
                    ? t("circles.statusOwner")
                    : t("circles.statusAccepted")}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{circle.title}</Text>

          <ReferenceBar label={t("circles.circleIdLabel")} value={circle.id} />
        </DetailsCard>

        <MeetingCard
          platform={circle.meetingPlatform}
          url={activeLesson?.session.meetingUrl || circle.meetingUrl}
          next={nextMeeting(circle)}
        />

        {(canManageAsTeacher || activeLesson) && (
          <DetailsCard
            icon={<Radio size={18} color={THEME.colors.primary} />}
            title={t("lesson.liveLessonTitle")}
          >
            {activeLesson ? (
              <Text style={styles.description}>
                {t("lesson.activeLessonBanner")}
              </Text>
            ) : null}
            <AppButton
              title={
                activeLesson
                  ? canManageAsTeacher
                    ? t("lesson.enterLiveLesson")
                    : t("lesson.activeLessonJoinBtn")
                  : t("lesson.startLiveLesson")
              }
              disabled={startingLesson}
              onPress={() => void handleStartOrOpenLesson()}
              icon={<Video size={17} color="#FFFFFF" />}
            />
          </DetailsCard>
        )}

        <DetailsCard
          icon={<CalendarDays size={18} color={ICON_COLOR} />}
          title={t("circles.holdingSchedule")}
        >
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <MiniStat
                icon={<CalendarDays size={14} color={GRAY} />}
                label={t("circles.daysLabel")}
                value={daysLabel(circle)}
              />
              <MiniStat
                icon={<Clock size={14} color={GRAY} />}
                label={t("circles.timeLabel")}
                value={timeRangeShort(circle)}
              />
            </View>

            <View style={styles.gridRow}>
              <MiniStat
                icon={<Hourglass size={14} color={GRAY} />}
                label={t("circles.durationLabel")}
                value={durationLabel(circle.durationMinutes)}
              />
              <MiniStat
                icon={<ArrowLeftRight size={14} color={GRAY} />}
                label={t("circles.sessionModeLabel")}
                value={circle.sessionMode}
                valueColor={THEME.colors.primary}
              />
            </View>
          </View>
        </DetailsCard>

        <DetailsCard
          icon={<GraduationCap size={18} color={ICON_COLOR} />}
          title={t("circles.circleTeacher")}
        >
          <View style={styles.teacherBox}>
            <View style={styles.teacherNameRow}>
              <Text style={styles.teacherName}>
                {`${circle.teacherRole} ${circle.teacherName}`}
              </Text>
              <BadgeCheck size={18} color={THEME.colors.primary} />
            </View>

            <Text style={styles.teacherBio}>{circle.teacherBio}</Text>

            <View style={styles.experienceRow}>
              <Award size={14} color={GRAY} />
              <Text style={styles.experienceText}>{circle.teacherExperience}</Text>
            </View>
          </View>
        </DetailsCard>

        <DetailsCard
          icon={<BookOpen size={18} color={ICON_COLOR} />}
          title={t("circles.aboutCircleShort")}
        >
          <Text style={styles.description}>{circle.description}</Text>

          <View style={styles.divider} />

          <View style={styles.tags}>
            {circle.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}

            <View style={styles.tag}>
              <Text style={styles.tagText}>
                {t("circles.maxStudentsTag", {
                  max: formatDigits(circle.maxStudents),
                })}
              </Text>
            </View>
          </View>
        </DetailsCard>

        <View style={styles.verse}>
          <View style={styles.verseRow}>
            <Sparkle size={14} color={GOLD} fill={GOLD} />
            <Text style={styles.verseText}>«وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا»</Text>
            <Sparkle size={14} color={GOLD} fill={GOLD} />
          </View>

          <Text style={styles.verseSource}>{t("home.verseMuzzammilSource")}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
