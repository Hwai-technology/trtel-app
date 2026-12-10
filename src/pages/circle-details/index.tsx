import { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useLocalSearchParams, type Href } from "expo-router";
import * as Clipboard from "expo-clipboard";
import {
  BadgeCheck,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  Clock,
  Contact,
  Copy,
  Hash,
  Hourglass,
  LogIn,
  Send,
  User,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import {
  CIRCLES_TIMEZONE,
  CIRCLE_CERTIFICATE,
  daysLabel,
  getCircle,
  timeFromToLabel,
  type CircleStatus,
} from "@/constants/circles";
import { useCircleRequests } from "@/context/CircleRequestsContext";
import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import RouteStub from "@/components/azkar/RouteStub";
import StatusChip from "@/components/circles/StatusChip";
import DetailsCard from "@/components/circles/DetailsCard";
import InfoRow from "@/components/circles/InfoRow";

const ICON_COLOR = "#2F6F5C";

const NOTE_KEYS: Record<CircleStatus, TranslationKey> = {
  available: "circles.statusHintAvailable",
  pending: "circles.statusHintPending",
  accepted: "circles.statusHintAccepted",
  rejected: "circles.statusHintRejected",
};

import { styles } from "./styles";

export default function CircleDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, formatDigits } = useTranslation();
  const { getStatus, sendRequest, cancelRequest } = useCircleRequests();
  const [copied, setCopied] = useState(false);

  const circle = getCircle(id);

  if (!circle) return <RouteStub title={t("circles.circleNotFound")} />;

  const status = getStatus(circle);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(circle.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleAction = () => {
    if (status === "available" || status === "rejected") {
      sendRequest(circle.id);
    } else if (status === "pending") {
      cancelRequest(circle.id);
    } else router.push(`/joined-circle/${circle.id}` as Href);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title={t("circles.circleDetails")}
        onBack={() => router.back()}
        logo={
          <Image
            source={require("../../assets/images/trtel_logo (1).png")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 140 + insets.bottom },
        ]}
      >
        <DetailsCard>
          <View style={styles.statusRow}>
            <StatusChip status={status} large withDot />
          </View>

          <Text style={styles.title}>{circle.title}</Text>

          <View style={styles.referenceBar}>
            <View style={styles.referenceInfo}>
              <Hash size={16} color={THEME.colors.textSecondary} />
              <Text style={styles.referenceLabel}>{t("circles.refNumberLabel")}</Text>
              <Text style={styles.referenceValue}>{circle.id}</Text>
            </View>

            <Pressable style={styles.copyButton} onPress={handleCopy}>
              {copied ? (
                <Check size={14} color={THEME.colors.primary} />
              ) : (
                <Copy size={14} color={THEME.colors.text} />
              )}
              <Text style={styles.copyText}>
                {copied ? t("circles.copied") : t("circles.copy")}
              </Text>
            </Pressable>
          </View>
        </DetailsCard>

        <DetailsCard
          icon={<BookOpen size={18} color={ICON_COLOR} />}
          title={t("circles.aboutCircle")}
        >
          <Text style={styles.description}>{circle.description}</Text>
        </DetailsCard>

        <DetailsCard
          icon={<CalendarDays size={18} color={ICON_COLOR} />}
          title={t("circles.scheduleTitle")}
        >
          <View style={styles.rows}>
            <InfoRow
              icon={<CalendarClock size={18} color={ICON_COLOR} />}
              label={t("circles.holdingDaysLabel")}
              value={daysLabel(circle)}
              trailing={circle.frequency}
            />
            <InfoRow
              icon={<Clock size={18} color={ICON_COLOR} />}
              label={t("circles.timeWithTz", { tz: t("circles.timezone") })}
              value={timeFromToLabel(circle)}
            />
            <InfoRow
              icon={<Hourglass size={18} color={ICON_COLOR} />}
              label={t("circles.durationLabel")}
              value={t("circles.durationPerSession", {
                minutes: formatDigits(circle.durationMinutes),
              })}
            />
          </View>
        </DetailsCard>

        <DetailsCard
          icon={<Contact size={18} color={ICON_COLOR} />}
          title={t("circles.supervisorTeacher")}
        >
          <View style={styles.teacherRow}>
            <View style={styles.teacherTexts}>
              <View style={styles.teacherNameRow}>
                <Text style={styles.teacherName}>
                  {`${circle.teacherRole} ${circle.teacherName}`}
                </Text>
                <BadgeCheck size={16} color={THEME.colors.primary} />
              </View>

              <Text style={styles.teacherBio}>{circle.teacherBio}</Text>
            </View>

            {circle.teacherPhoto ? (
              <Image
                source={{ uri: circle.teacherPhoto }}
                style={styles.photo}
              />
            ) : (
              <View style={[styles.photo, styles.photoPlaceholder]}>
                <User size={28} color={THEME.colors.textSecondary} />
              </View>
            )}
          </View>
        </DetailsCard>

        <View style={styles.certificate}>
          <Text style={styles.certificateTitle}>
            {t("circles.certificateTitle")}
          </Text>
          <Text style={styles.certificateText}>
            {t("circles.certificateDescription")}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <AppButton
          title={
            status === "available"
              ? t("circles.sendJoinRequest")
              : status === "rejected"
                ? t("circles.resendJoinRequest")
                : status === "pending"
                  ? t("circles.cancelJoinRequest")
                  : t("circles.enterCircle")
          }
          variant={status === "pending" ? "secondary-white" : "primary"}
          onPress={handleAction}
          iconPosition="right"
          icon={
            status === "available" || status === "rejected" ? (
              <Send size={16} color="#FFFFFF" />
            ) : status === "accepted" ? (
              <LogIn size={16} color="#FFFFFF" />
            ) : undefined
          }
        />

        <Text style={styles.bottomNote}>{t(NOTE_KEYS[status])}</Text>
      </View>
    </SafeAreaView>
  );
}
