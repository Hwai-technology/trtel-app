import { type ComponentRef, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { MoreVertical } from "lucide-react-native";

import { THEME } from "../../constants/theme";

export type CardMenuItem = {
  label: string;
  onPress: () => void;
  danger?: boolean;
};

type AppCardMenuProps = {
  open: boolean;
  onToggle: () => void;
  items: CardMenuItem[];
};

type Anchor = { x: number; y: number; width: number; height: number };

const MENU_WIDTH = 150;
const SCREEN_MARGIN = 12;
// وقت انتظار تسكير القائمة قبل تنفيذ الإجراء (عشان نافذة الحذف ما تتعارض معها)
const CLOSE_DELAY = 300;

export default function AppCardMenu({ open, onToggle, items }: AppCardMenuProps) {
  const buttonRef = useRef<ComponentRef<typeof Pressable>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const { width: windowWidth } = useWindowDimensions();

  // قبل ما نفتح القائمة: نقيس وين الزر على الشاشة
  const handleButtonPress = () => {
    if (open) {
      onToggle();
      return;
    }

    buttonRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      onToggle();
    });
  };

  const handleItemPress = (item: CardMenuItem) => {
    console.log("MENU ITEM PRESSED:", item.label); // تشخيص مؤقت، بتحذفيه لاحقاً
    onToggle(); // سكّري القائمة أول
    setTimeout(item.onPress, CLOSE_DELAY);
  };

  // مكان القائمة: تحت الزر، وما بتطلع برّا الشاشة
  const left = anchor
    ? Math.min(
        Math.max(anchor.x, SCREEN_MARGIN),
        windowWidth - MENU_WIDTH - SCREEN_MARGIN,
      )
    : 0;
  const top = anchor ? anchor.y + anchor.height + 4 : 0;

  return (
    <View>
      <Pressable
        ref={buttonRef}
        collapsable={false}
        style={styles.button}
        onPress={handleButtonPress}
        hitSlop={8}
      >
        <MoreVertical size={18} color={THEME.colors.textSecondary} />
      </Pressable>

      <Modal
        visible={open && anchor !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onToggle}
      >
        {/* ضغطة برّا القائمة بتسكّرها */}
        <Pressable style={StyleSheet.absoluteFill} onPress={onToggle} />

        <View style={[styles.menu, { top, left }]}>
          {items.map((item, index) => (
            <View key={item.label}>
              {index > 0 && <View style={styles.divider} />}

              <Pressable style={styles.item} onPress={() => handleItemPress(item)}>
                <Text style={[styles.text, item.danger ? styles.danger : styles.normal]}>
                  {item.label}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  menu: {
    position: "absolute",
    width: MENU_WIDTH,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: THEME.colors.stroke,
    elevation: 6,
    ...THEME.shadows.small,
  },
  item: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: "flex-end",
  },
  text: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 12,
    textAlign: "right",
  },
  normal: { color: THEME.colors.text },
  danger: { color: "#D32F2F" },
  divider: {
    height: 1,
    backgroundColor: THEME.colors.stroke,
  },
});