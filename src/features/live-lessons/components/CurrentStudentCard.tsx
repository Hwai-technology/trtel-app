import { Text, View } from "react-native";
import {
  QueueEntryStatus,
  type LessonQueueEntryDto,
} from "@/features/live-lessons/contracts";

import { useTranslation } from "@/context/SettingsContext";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";
import { controlStyles } from "./controls.styles";
import { layoutStyles } from "./styles";

interface CurrentStudentCardProps {
  currentEntry: LessonQueueEntryDto | null;
  remainingAcceptSeconds: number;
}

export default function CurrentStudentCard({
  currentEntry,
  remainingAcceptSeconds,
}: CurrentStudentCardProps) {
  const { t, formatDigits, rowDirection, textAlign } = useTranslation();

  return (
    <View style={layoutStyles.card}>
      <Text style={[layoutStyles.sectionTitle, { textAlign }]}>
        {t("lesson.currentStudentTitle")}
      </Text>
      {currentEntry ? (
        <View style={controlStyles.spotlightBox}>
          <View
            style={[layoutStyles.rowBetween, { flexDirection: rowDirection }]}
          >
            <Text style={controlStyles.spotlightName}>
              {currentEntry.studentName}
            </Text>
            <View style={controlStyles.statusPill}>
              <Text style={controlStyles.statusPillText}>
                {t(
                  `lesson.queueStatus.${currentEntry.status}` as TranslationKey,
                )}
              </Text>
            </View>
          </View>
          <Text style={[controlStyles.spotlightMeta, { textAlign }]}>
            {currentEntry.status === QueueEntryStatus.NOTIFIED
              ? t("lesson.waitingForAcceptance", {
                  sec: formatDigits(remainingAcceptSeconds),
                })
              : t("lesson.readingNow")}
          </Text>
        </View>
      ) : (
        <Text style={[layoutStyles.mutedText, { textAlign }]}>
          {t("lesson.noCurrentStudent")}
        </Text>
      )}
    </View>
  );
}
