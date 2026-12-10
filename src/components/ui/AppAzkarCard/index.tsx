import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Check } from "lucide-react-native";

import { useTranslation } from "../../../context/SettingsContext";
import { styles } from "./styles";

type AppAzkarCardProps = {
  text: string;
  repetitions: number;
};

export default function AppAzkarCard({ text, repetitions }: AppAzkarCardProps) {
  const { t, formatDigits } = useTranslation();
  const [count, setCount] = useState(0);

  const isCompleted = count >= repetitions;

  const handlePress = () => {
    if (isCompleted) return;

    setCount((prev) => Math.min(prev + 1, repetitions));
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isCompleted}
      style={[styles.container, isCompleted && styles.completedContainer]}
    >
      <Text style={styles.text}>{text}</Text>

      <View style={styles.footer}>
        <Text style={styles.counter}>
          {formatDigits(count)} / {formatDigits(repetitions)}
        </Text>

        {isCompleted && (
          <View style={styles.completedBadge}>
            <Check size={14} color="#047464" />
            <Text style={styles.completedText}>{t("azkar.completedChip")}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
