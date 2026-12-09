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
import AppBar from "@/components/ui/AppBar";
import AppButton from "@/components/ui/AppButton";
import RouteStub from "@/components/azkar/RouteStub";
import StatusChip from "@/components/circles/StatusChip";
import DetailsCard from "@/components/circles/DetailsCard";
import InfoRow from "@/components/circles/InfoRow";
import JoinConfirmSheet from "@/components/circles/JoinConfirmSheet";

const BROWN = "#8A5A24";
const CREAM = "#F7F5EC";
const ICON_COLOR = "#2F6F5C";

// نص الملاحظة تحت الزر لكل حالة
const NOTES: Record<CircleStatus, string> = {
  available: "سيتم إشعارك بقبول الطلب وموعد المقابلة المبدئية",
  pending: "طلبك قيد المراجعة، وسيتم إشعارك بالنتيجة",
  accepted: "أنت عضو في هذه الحلقة",
  rejected: "لم تتم الموافقة على طلب انضمامك إلى هذه الحلقة",
};

export default function CircleDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getStatus, sendRequest, cancelRequest } = useCircleRequests();
  const [copied, setCopied] = useState(false);

  const circle = getCircle(id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (!circle) return <RouteStub title="الحلقة غير موجودة" />;

  const status = getStatus(circle);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(circle.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleAction = () => {
    if (status === "available")
      setConfirmOpen(true); // كان: sendRequest(circle.id)
    else if (status === "pending") cancelRequest(circle.id);
    else router.push(`/joined-circle/${circle.id}` as Href);
  };

  const handleConfirmJoin = () => {
    sendRequest(circle.id);
    setConfirmOpen(false);
  };

 
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <AppBar
        title="تفاصيل الحلقة"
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
        {/* ١) الحالة والعنوان ورقم الحلقة */}
        <DetailsCard>
          <View style={styles.statusRow}>
            <StatusChip status={status} large withDot />
          </View>

          <Text style={styles.title}>{circle.title}</Text>

          <View style={styles.referenceBar}>
            <View style={styles.referenceInfo}>
              <Hash size={16} color={THEME.colors.textSecondary} />
              <Text style={styles.referenceLabel}>رقم الحلقة المرجعي:</Text>
              <Text style={styles.referenceValue}>{circle.id}</Text>
            </View>

            <Pressable style={styles.copyButton} onPress={handleCopy}>
              {copied ? (
                <Check size={14} color={THEME.colors.primary} />
              ) : (
                <Copy size={14} color={THEME.colors.text} />
              )}
              <Text style={styles.copyText}>{copied ? "تم النسخ" : "نسخ"}</Text>
            </Pressable>
          </View>
        </DetailsCard>

        {/* ٢) عن الحلقة */}
        <DetailsCard
          icon={<BookOpen size={18} color={ICON_COLOR} />}
          title="عن الحلقة ومنهجها"
        >
          <Text style={styles.description}>{circle.description}</Text>
        </DetailsCard>

        {/* ٣) مواعيد اللقاءات */}
        <DetailsCard
          icon={<CalendarDays size={18} color={ICON_COLOR} />}
          title="مواعيد اللقاءات"
        >
          <View style={styles.rows}>
            <InfoRow
              icon={<CalendarClock size={18} color={ICON_COLOR} />}
              label="أيام الانعقاد"
              value={daysLabel(circle)}
              trailing={circle.frequency}
            />
            <InfoRow
              icon={<Clock size={18} color={ICON_COLOR} />}
              label={`التوقيت (${CIRCLES_TIMEZONE})`}
              value={timeFromToLabel(circle)}
            />
            <InfoRow
              icon={<Hourglass size={18} color={ICON_COLOR} />}
              label="مدة اللقاء"
              value={`${circle.durationMinutes} دقيقة لكل جلسة`}
            />
          </View>
        </DetailsCard>

        {/* ٤) المعلم المشرف */}
        <DetailsCard
          icon={<Contact size={18} color={ICON_COLOR} />}
          title="المعلم المشرف"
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

        {/* ٥) الشهادة */}
        <View style={styles.certificate}>
          <Text style={styles.certificateTitle}>
            {CIRCLE_CERTIFICATE.title}
          </Text>
          <Text style={styles.certificateText}>
            {CIRCLE_CERTIFICATE.description}
          </Text>
        </View>
      </ScrollView>

      {/* الشريط السفلي الثابت */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <AppButton
          title={
            status === "available"
              ? "إرسال طلب الانضمام للحلقة"
              : status === "rejected"
                ? "إعادة إرسال طلب الانضمام"
                : status === "pending"
                  ? "إلغاء طلب الانضمام"
                  : "الدخول إلى الحلقة"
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

        <Text style={styles.bottomNote}>{NOTES[status]}</Text>
      </View>
      <JoinConfirmSheet
  visible={confirmOpen}
  circle={circle}
  onClose={() => setConfirmOpen(false)}
  onConfirm={handleConfirmJoin}
/>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 16,
  },

  statusRow: {
    alignItems: "flex-end",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    lineHeight: 30,
    color: THEME.colors.primary,
    textAlign: "right",
  },

  referenceBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    backgroundColor: CREAM,
  },
  referenceInfo: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  referenceLabel: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  referenceValue: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: THEME.colors.text,
  },
  copyButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    ...THEME.shadows.small,
  },
  copyText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.text,
  },

  description: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    lineHeight: 26,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  rows: {
    gap: 10,
  },

  teacherRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: CREAM,
  },
  teacherTexts: {
    flex: 1,
    gap: 6,
  },
  teacherNameRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  teacherName: {
    flexShrink: 1,
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: THEME.colors.text,
    textAlign: "right",
  },
  teacherBio: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    lineHeight: 22,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  photoPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ECE9DF",
  },

  certificate: {
    gap: 4,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#EDE3C8",
  },
  certificateTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 14,
    color: "#3F2F14",
    textAlign: "right",
  },
  certificateText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: BROWN,
    textAlign: "right",
  },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: "#FCFAF3",
    borderTopWidth: 1,
    borderTopColor: "#EFECE3",
    ...THEME.shadows.medium,
  },
  bottomNote: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
