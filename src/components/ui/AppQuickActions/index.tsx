import { View, Text, Pressable } from "react-native";
import {
  Type,
  BookOpen,
  MessageCircle,
  Triangle,
  type LucideIcon,
} from "lucide-react-native";

import { useTranslation } from "../../../context/SettingsContext";
import type { TranslationKey } from "../../../interfaces/shared/i18n.interface";
import { styles } from "./styles";

export type QuickActionId = "font" | "tafsir" | "bookmark" | "note";

type QuickAction = {
  id: QuickActionId;
  labelKey: TranslationKey;
  icon: LucideIcon;
  tint: string;
  color: string;
  filled?: boolean;
  flip?: boolean;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "font",
    labelKey: "quran.quickFont",
    icon: Type,
    tint: "#D9EEE8",
    color: "#0B7A66",
    filled: true,
  },
  {
    id: "tafsir",
    labelKey: "quran.quickTafsir",
    icon: BookOpen,
    tint: "#F7DDA8",
    color: "#8A5A24",
  },
  {
    id: "note",
    labelKey: "quran.quickNote",
    icon: MessageCircle,
    tint: "#EBE9E4",
    color: "#8B3A2E",
  },
  {
    id: "bookmark",
    labelKey: "quran.quickBookmark",
    icon: Triangle,
    tint: "#E4EBE6",
    color: "#0B7A66",
    flip: true,
  },
];

type AppQuickActionsProps = {
  onAction: (id: QuickActionId) => void;
  bookmarked?: boolean;
};

export default function AppQuickActions({
  onAction,
  bookmarked = false,
}: AppQuickActionsProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      {QUICK_ACTIONS.map((action) => {
        const Icon = action.icon;
        const isActiveBookmark = action.id === "bookmark" && bookmarked;
        const label = isActiveBookmark
          ? t("quran.quickRemoveBookmark")
          : t(action.labelKey);
        const filled = action.filled || isActiveBookmark;

        return (
          <Pressable
            key={action.id}
            style={styles.action}
            onPress={() => onAction(action.id)}
          >
            <View style={[styles.iconCircle, { backgroundColor: action.tint }]}>
              <Icon
                size={20}
                color={action.color}
                fill={filled ? action.color : "none"}
                style={
                  action.flip
                    ? { transform: [{ rotate: "180deg" }] }
                    : undefined
                }
              />
            </View>

            <Text style={styles.label}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
