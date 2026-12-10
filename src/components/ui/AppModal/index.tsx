import type { ReactNode } from "react";
import {
  Modal,
  View,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type AppModalProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export default function AppModal({
  visible,
  onClose,
  children,
}: AppModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* بيرفع النافذة لما تطلع الكيبورد */}
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* الخلفية المعتّمة: ضغطة عليها بتسكّر */}
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View style={styles.card}>{children}</View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
