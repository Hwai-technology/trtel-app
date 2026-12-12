import { View, Text, Pressable } from "react-native";
import { Bookmark } from "lucide-react-native";

import { THEME } from "@/constants/theme";

import { styles } from "./styles";

type MushafPageStripProps = {
  right: string;
  center: string;
  left: string;
  edge: "top" | "bottom";
  highlightCenter?: boolean;
  bookmarked?: boolean;
  onPressBookmark?: () => void;
};

export default function MushafPageStrip({
  right,
  center,
  left,
  edge,
  highlightCenter = false,
  bookmarked = false,
  onPressBookmark,
}: MushafPageStripProps) {
  return (
    <View
      style={[
        styles.strip,
        edge === "top" ? styles.lineBelow : styles.lineAbove,
      ]}
    >
      <Text style={[styles.text, styles.right]}>{right}</Text>

      <Pressable
        style={styles.centerGroup}
        onPress={onPressBookmark}
        disabled={!onPressBookmark}
        hitSlop={8}
      >
        {(bookmarked || onPressBookmark) && (
          <Bookmark
            size={14}
            color={bookmarked ? THEME.colors.primary : THEME.colors.textSecondary}
            fill={bookmarked ? THEME.colors.primary : "none"}
          />
        )}
        <Text style={[styles.text, highlightCenter && styles.centerHighlight]}>
          {center}
        </Text>
      </Pressable>

      <Text style={[styles.text, styles.left]}>{left}</Text>
    </View>
  );
}
