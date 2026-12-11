import type { LucideIcon } from "lucide-react-native";

import type { TranslationKey } from "@/i18n";

export type NavTab = "home" | "quran" | "azkar" | "circles" | "more";

export type AppBottomNavProps = {
  activeTab: NavTab;
  onTabPress: (tab: NavTab) => void;
};

export type NavItemConfig = {
  id: NavTab;
  labelKey: TranslationKey;
  icon: LucideIcon;
};
