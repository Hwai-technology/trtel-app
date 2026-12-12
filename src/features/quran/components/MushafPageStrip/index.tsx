import { View, Text, Pressable } from "react-native";
import { Bookmark, Pause, Volume2 } from "lucide-react-native";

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
  listenLabel?: string;
  isListeningHere?: boolean;
  onPressListenFromHere?: () => void;
};

export default function MushafPageStrip({
  right,
  center,
  left,
  edge,
  highlightCenter = false,
  bookmarked = false,
  onPressBookmark,
  listenLabel,
  isListeningHere = false,
  onPressListenFromHere,
}: MushafPageStripProps) {
  return (
    <View
      style={[
        styles.strip,
        edge === "top" ? styles.lineBelow : styles.lineAbove,
      ]}
    >
      <Text style={[styles.text, styles.right]} numberOfLines={1}>
        {right}
      </Text>

      <View style={styles.centerCluster}>
        <Pressable
          style={styles.centerGroup}
          onPress={onPressBookmark}
          disabled={!onPressBookmark}
          hitSlop={8}
        >
          {(bookmarked || onPressBookmark) && (
            <Bookmark
              size={14}
              color={
                bookmarked ? THEME.colors.primary : THEME.colors.textSecondary
              }
              fill={bookmarked ? THEME.colors.primary : "none"}
            />
          )}
          <Text
            style={[styles.text, highlightCenter && styles.centerHighlight]}
          >
            {center}
          </Text>
        </Pressable>

        {onPressListenFromHere ? (
          <Pressable
            style={[
              styles.listenPill,
              isListeningHere && styles.listenPillActive,
            ]}
            onPress={onPressListenFromHere}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={listenLabel}
          >
            {isListeningHere ? (
              <Pause size={12} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Volume2 size={12} color={THEME.colors.primary} />
            )}
            {listenLabel ? (
              <Text
                style={[
                  styles.listenPillText,
                  isListeningHere && styles.listenPillTextActive,
                ]}
                numberOfLines={1}
              >
                {listenLabel}
              </Text>
            ) : null}
          </Pressable>
        ) : null}
      </View>

      <Text style={[styles.text, styles.left]} numberOfLines={1}>
        {left}
      </Text>
    </View>
  );
}
