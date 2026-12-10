import { View, Text, Pressable } from "react-native";
import Slider from "@react-native-community/slider";
import { X, Type, Play } from "lucide-react-native";

import { THEME } from "../../../constants/theme";
import {
  FONT_SIZE_MIN,
  FONT_SIZE_MAX,
  useTranslation,
} from "../../../context/SettingsContext";
import AppModal from "../../ui/AppModal";
import AppButton from "../../ui/AppButton";

import { styles } from "./styles";

const BROWN = "#8A5A24";

type FontSettingsModalProps = {
  visible: boolean;
  onClose: () => void;
  value: number;
  onChange: (size: number) => void;
  onSave: () => void;
};

export default function FontSettingsModal({
  visible,
  onClose,
  value,
  onChange,
  onSave,
}: FontSettingsModalProps) {
  const { t } = useTranslation();
  return (
    <AppModal visible={visible} onClose={onClose}>
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <Type size={20} color={BROWN} />
          <Text style={styles.title}>{t("quran.fontModalTitle")}</Text>
        </View>

        <Pressable style={styles.closeButton} onPress={onClose}>
          <X size={18} color={THEME.colors.text} />
        </Pressable>
      </View>

      <View style={styles.box}>
        <View style={styles.boxHeader}>
          <Text style={styles.label}>{t("quran.fontSizeLabel")}</Text>
          <Text style={styles.value}>{`${Math.round(value)}px`}</Text>
        </View>

        <View style={styles.sliderRow}>
          <Text style={styles.smallA}>A</Text>

          <Slider
            style={styles.slider}
            minimumValue={FONT_SIZE_MIN}
            maximumValue={FONT_SIZE_MAX}
            step={1}
            value={value}
            onValueChange={onChange}
            minimumTrackTintColor={THEME.colors.primary}
            maximumTrackTintColor="#E8E4D8"
            thumbTintColor={THEME.colors.primary}
          />

          <Text style={styles.bigA}>A</Text>
        </View>
      </View>

      <View style={styles.section}>
        <AppButton
          title={t("quran.saveFont")}
          onPress={onSave}
          icon={<Play size={14} color="#FFFFFF" fill="#FFFFFF" />}
          iconPosition="right"
        />
      </View>
    </AppModal>
  );
}
