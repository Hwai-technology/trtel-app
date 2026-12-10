import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  House,
  BookOpen,
  Sprout,
  Users,
  SlidersHorizontal,
} from "lucide-react-native";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";

import { styles } from "./styles";
import type { AppBottomNavProps, NavItemConfig, NavTab } from "./types";

export type { NavTab };

const NAV_ITEMS: NavItemConfig[] = [
  { id: "home", labelKey: "nav.home", icon: House },
  { id: "quran", labelKey: "nav.quran", icon: BookOpen },
  { id: "azkar", labelKey: "nav.azkar", icon: Sprout },
  { id: "circles", labelKey: "nav.circles", icon: Users },
  { id: "more", labelKey: "nav.more", icon: SlidersHorizontal },
];

export default function AppBottomNav({
  activeTab,
  onTabPress,
}: AppBottomNavProps) {
  const insets = useSafeAreaInsets();
  const { t, rowDirection } = useTranslation();
  const bottomPad = Math.max(insets.bottom, 10);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { paddingBottom: bottomPad }]}
    >
      <View style={[styles.bar, { flexDirection: rowDirection }]}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <Pressable
              key={item.id}
              onPress={() => onTabPress(item.id)}
              style={({ pressed }) => [
                styles.tab,
                isActive && styles.tabActive,
                pressed && styles.tabPressed,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <View style={styles.iconWrap}>
                <Icon
                  size={isActive ? 22 : 20}
                  strokeWidth={isActive ? 2.3 : 1.75}
                  color={
                    isActive ? THEME.colors.primary : THEME.colors.textSecondary
                  }
                />
              </View>

              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {t(item.labelKey)}
              </Text>

              {isActive ? (
                <View style={styles.activeIndicator} />
              ) : (
                <View style={styles.inactiveIndicatorSpacer} />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
