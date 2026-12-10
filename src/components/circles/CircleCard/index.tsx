import { View, Text, Pressable, StyleSheet } from "react-native";
import { CalendarDays } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import { scheduleLabel, type Circle, type CircleStatus } from "../../../constants/circles";
import { useTranslation } from "../../../context/SettingsContext";
import StatusChip from "../StatusChip";

import { styles } from "./styles";

type CircleCardProps = {
  circle: Circle;
  status: CircleStatus;
  onPress: () => void;
};

export default function CircleCard({ circle, status, onPress }: CircleCardProps) {
  const { t } = useTranslation();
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

        <Text style={styles.details}>{t("circles.circleDetails")}</Text>
      </View>
    </Pressable>
  );
}
