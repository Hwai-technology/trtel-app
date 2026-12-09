import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";
import AppModal from "../ui/AppModal";
import AppButton from "../ui/AppButton";

type ConfirmDeleteModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
   title?: string; // ← جديد
  message?: string; 
    confirmLabel?: string;
};

export default function ConfirmDeleteModal({
  visible,
  onClose,
  onConfirm,
    title = "حذف الملاحظة؟",
  message = "لن تتمكن من استرجاع هذه الملاحظة بعد حذفها.",
   confirmLabel = "حذف",
}: ConfirmDeleteModalProps) {
  return (
    <AppModal visible={visible} onClose={onClose}>
      <Text style={styles.title}>{title} </Text>
      <Text style={styles.message}>
       {message}
      </Text>

      <View style={styles.buttons}>
        <View style={styles.buttonWrap}>
        <AppButton title={confirmLabel} variant="danger" onPress={onConfirm} />
        </View>
        <View style={styles.buttonWrap}>
          <AppButton title="حذف" variant="danger" onPress={onConfirm} />
        </View>
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 16,
    color: THEME.colors.text,
    textAlign: "right",
  },
  message: {
    fontFamily: THEME.typography.fontFamily.regular,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "right",
    marginTop: 8,
  },
  buttons: {
    flexDirection: "row-reverse",
    gap: 12,
    marginTop: 20,
  },
  buttonWrap: {
    flex: 1,
  },
});
