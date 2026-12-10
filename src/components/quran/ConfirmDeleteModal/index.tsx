import { View, Text } from "react-native";

import { useTranslation } from "../../../context/SettingsContext";
import AppModal from "../../ui/AppModal";
import AppButton from "../../ui/AppButton";

import { styles } from "./styles";

type ConfirmDeleteModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
};

export default function ConfirmDeleteModal({
  visible,
  onClose,
  onConfirm,
  title,
  message,
}: ConfirmDeleteModalProps) {
  const { t } = useTranslation();
  return (
    <AppModal visible={visible} onClose={onClose}>
      <Text style={styles.title}>{title ?? t("quran.deleteNoteTitle")}</Text>
      <Text style={styles.message}>{message ?? t("quran.deleteNoteMessage")}</Text>

      <View style={styles.buttons}>
        <View style={styles.buttonWrap}>
          <AppButton
            title={t("common.cancel")}
            variant="secondary-white"
            onPress={onClose}
          />
        </View>
        <View style={styles.buttonWrap}>
          <AppButton title={t("common.delete")} variant="danger" onPress={onConfirm} />
        </View>
      </View>
    </AppModal>
  );
}
