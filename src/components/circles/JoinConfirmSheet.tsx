import { View, Text, Pressable, StyleSheet } from "react-native";
import { BookOpen, CalendarDays, Clock, Info, Send, X } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import { daysLabel, timeRangeLong, type Circle } from "../../constants/circles";
import AppBottomSheet from "../ui/AppBottomSheet";
import AppButton from "../ui/AppButton";
import InfoNote from "../ui/InfoNote";

const ICON_COLOR = "#2F6F5C";

type JoinConfirmSheetProps = {
  visible: boolean;
  circle: Circle;
  onClose: () => void;
  onConfirm: () => void;
};

export default function JoinConfirmSheet({
  visible,
  circle,
  onClose,
  onConfirm,
}: JoinConfirmSheetProps) {
  return (
    <AppBottomSheet visible={visible} onClose={onClose} dim>
      {/* العنوان */}
      <View style={styles.header}>
        <Text style={styles.title}>تأكيد طلب الانضمام</Text>

        <Pressable onPress={onClose} hitSlop={10}>
          <X size={20} color={THEME.colors.textSecondary} />
        </Pressable>
      </View>

      <Text style={styles.subtitle}>هل تريد إرسال طلب انضمام إلى هذه الحلقة؟</Text>

      {/* ملخص الحلقة */}
      <View style={styles.summary}>
        <View style={styles.summaryTop}>
          <View style={styles.iconBox}>
            <BookOpen size={20} color={THEME.colors.primary} />
          </View>

          <View style={styles.summaryTexts}>
            <Text style={styles.circleTitle}>{circle.title}</Text>
            <Text style={styles.teacher}>
              {`${circle.teacherRole}: ${circle.teacherName}`}
            </Text>
          </View>

          <View style={styles.liveChip}>
            <Text style={styles.liveText}>مباشر</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryBottom}>
          <View style={styles.metaGroup}>
            <CalendarDays size={14} color={ICON_COLOR} />
            <Text style={styles.metaText}>{daysLabel(circle)}</Text>
          </View>

          <View style={styles.metaGroup}>
            <Clock size={14} color={ICON_COLOR} />
            <Text style={styles.metaText}>{timeRangeLong(circle)}</Text>
          </View>
        </View>
      </View>

      {/* التنبيه */}
      <View style={styles.note}>
        <InfoNote
          icon={<Info size={16} color={THEME.colors.primary} />}
          text="سيتم إرسال طلبك إلى المعلّم لمراجعته. لن تتمكن من الانضمام إلى الحلقة إلا بعد الموافقة على طلبك."
        />
      </View>

      {/* الأزرار */}
      <View style={styles.buttons}>
        <AppButton
          title="تأكيد وإرسال الطلب"
          iconPosition="right"
          icon={<Send size={16} color="#FFFFFF" />}
          onPress={onConfirm}
        />

        <AppButton title="إلغاء" variant="secondary-white" onPress={onClose} />
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 18,
    color: THEME.colors.primary,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },

  summary: {
    marginTop: 16,
    padding: 14,
    gap: 12,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3DFD2",
  },
  summaryTop: {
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
    backgroundColor: "#E3F1EC",
  },
  summaryTexts: {
    flex: 1,
    alignItems: "flex-end",
    gap: 2,
  },
  circleTitle: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 15,
    color: THEME.colors.text,
    textAlign: "right",
  },
  teacher: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  liveChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#DCEFE8",
  },
  liveText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 11,
    color: THEME.colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: "#EFECE3",
  },
  summaryBottom: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    color: THEME.colors.text,
  },

  note: {
    marginTop: 14,
  },
  buttons: {
    marginTop: 18,
    gap: 10,
  },
});