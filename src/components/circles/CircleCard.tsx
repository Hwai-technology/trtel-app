import { View, Text, Pressable, StyleSheet } from "react-native";
import { CalendarDays } from "lucide-react-native";

import { THEME } from "../../constants/theme";
import { scheduleLabel, type Circle, type CircleStatus } from "../../constants/circles";
import StatusChip from "./StatusChip";

type CircleCardProps = {
  circle: Circle;
  status: CircleStatus;
  onPress: () => void;
};

export default function CircleCard({ circle, status, onPress }: CircleCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <StatusChip status={status} />
        <Text style={styles.id}>{`ID: ${circle.id}`}</Text>
      </View>

      <Text style={styles.title}>{circle.title}</Text>
      <Text style={styles.teacher}>{`${circle.teacherRole}: ${circle.teacherName}`}</Text>

      <View style={styles.footer}>
        <View style={styles.schedule}>
          <CalendarDays size={16} color="#C9A24D" />
          <Text style={styles.scheduleText}>{scheduleLabel(circle)}</Text>
        </View>

        <Text style={styles.details}>تفاصيل الحلقة</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFECE3",
    ...THEME.shadows.small,
  },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  id: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  teacher: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 13,
    color: THEME.colors.textSecondary,
    textAlign: "right",
  },
  footer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#EFECE3",
  },
  schedule: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  scheduleText: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  details: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 12,
    color: THEME.colors.primary,
  },
});