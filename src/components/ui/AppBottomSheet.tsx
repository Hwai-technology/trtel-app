import type { ReactNode } from "react";
import { Modal, View, Pressable, StyleSheet } from "react-native";
import { THEME } from "../../constants/theme";

type AppBottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  dim?: boolean; // ← جديد: تعتيم الخلفية
};

export default function AppBottomSheet({
  visible,
  onClose,
  children,
  dim = false,
}: AppBottomSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={[styles.backdrop, dim && styles.backdropDim]}
          onPress={onClose}
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "transparent",
  },

  backdropDim: {
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },

  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D9D6CC",
    alignSelf: "center",
    marginBottom: THEME.spacing.lg,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "transparent",
  },

  sheet: {
    width: 400,
    maxWidth: "100%",
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: THEME.spacing.lg,
    paddingBottom: THEME.spacing.xxl,
    overflow: "hidden",
  },
});
