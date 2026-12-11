import { Pressable, Text, View } from "react-native";
import { Check, Square, Volume2 } from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { MUEZZINS } from "@/constants/adhan";
import { useTranslation } from "@/context/SettingsContext";

import { styles } from "./styles";

type Props = {
  selectedMuezzinId: string;
  isPlayingAdhan: boolean;
  playingMuezzinId: string | null;
  onSelect: (id: string) => void;
  onPlay: (id: string) => void;
};

export default function MuezzinSection({
  selectedMuezzinId,
  isPlayingAdhan,
  playingMuezzinId,
  onSelect,
  onPlay,
}: Props) {
  const { t, rowDirection, alignStart, textAlign, writingDirection } =
    useTranslation();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { textAlign, writingDirection }]}>
        {t("prayer.muezzinSectionTitle")}
      </Text>
      <View style={styles.muezzinList}>
        {MUEZZINS.map((m) => {
          const isSelected = selectedMuezzinId === m.id;
          const isPlayingThis = isPlayingAdhan && playingMuezzinId === m.id;

          return (
            <Pressable
              key={m.id}
              style={[
                styles.muezzinCard,
                { flexDirection: rowDirection },
                isSelected && styles.muezzinCardSelected,
              ]}
              onPress={() => onSelect(m.id)}
            >
              <View style={[styles.muezzinInfo, { flexDirection: rowDirection }]}>
                <View
                  style={[
                    styles.radioCircle,
                    isSelected && styles.radioCircleSelected,
                  ]}
                >
                  {isSelected ? <Check size={12} color="#FFFFFF" /> : null}
                </View>
                <View style={[styles.muezzinTexts, { alignItems: alignStart }]}>
                  <Text
                    style={[styles.muezzinName, { textAlign, writingDirection }]}
                  >
                    {t(m.nameKey)}
                  </Text>
                  <Text
                    style={[styles.muezzinSub, { textAlign, writingDirection }]}
                  >
                    {t(m.subtitleKey)}
                  </Text>
                </View>
              </View>

              <Pressable
                style={[
                  styles.playSmallBtn,
                  isPlayingThis && styles.playSmallBtnActive,
                ]}
                onPress={() => onPlay(m.id)}
              >
                {isPlayingThis ? (
                  <Square size={14} color="#FFFFFF" fill="#FFFFFF" />
                ) : (
                  <Volume2 size={16} color={THEME.colors.primary} />
                )}
              </Pressable>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
