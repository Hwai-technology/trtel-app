import type { ReactNode } from "react";
import { Modal, View, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type AppBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export default function AppBottomSheet({
  visible,
  onClose,
  children,
}: AppBottomSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(THEME.spacing.xxl, insets.bottom + 16) },
          ]}
        >
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
}
