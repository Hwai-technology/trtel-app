import { View, Text, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  House,
  BookOpen,
  Sprout,
  Users,
  LayoutGrid,
} from "lucide-react-native";

import { THEME } from "../../constants/theme";

export type NavTab = "home" | "quran" | "azkar" | "circles" | "more";

type AppBottomNavProps = {
  activeTab: NavTab;
  onTabPress: (tab: NavTab) => void;
};

const NAV_ITEMS = [
  {
    id: "home",
    label: "الرئيسية",
    icon: House,
  },
  {
    id: "quran",
    label: "القرآن",
    icon: BookOpen,
  },
  {
    id: "azkar",
    label: "الأذكار",
    icon: Sprout,
  },
  {
    id: "circles",
    label: "المقرأة",
    icon: Users,
  },
  {
    id: "more",
    label: "المزيد",
    icon: LayoutGrid,
  },
] as const;

export default function AppBottomNav({
  activeTab,
  onTabPress,
}: AppBottomNavProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <View style={[styles.outer, { paddingBottom: bottomPad }]}>
      <View style={styles.inner}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <Pressable
              key={item.id}
              onPress={() => onTabPress(item.id)}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <View
                style={[styles.iconPill, isActive && styles.iconPillActive]}
              >
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.2 : 1.8}
                  color={isActive ? "#FFFFFF" : THEME.colors.textSecondary}
                />
              </View>

              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#E8E5DA",
    paddingTop: 8,
    paddingHorizontal: THEME.spacing.sm,
    ...THEME.shadows.medium,
  },
  inner: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 2,
  },
  iconPill: {
    width: 50,
    height: 30,
    borderRadius: THEME.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  iconPillActive: {
    backgroundColor: THEME.colors.primary,
    ...THEME.shadows.small,
  },
  label: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 11,
    color: THEME.colors.textSecondary,
  },
  labelActive: {
    fontFamily: THEME.typography.fontFamily.bold,
    color: THEME.colors.primary,
  },
});
