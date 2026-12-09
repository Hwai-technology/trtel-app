import { useEffect, useState } from "react";
import { View, Keyboard, Platform, StyleSheet } from "react-native";
import { router, usePathname, type Href } from "expo-router";

import { THEME } from "../constants/theme";
import AppBottomNav, { type NavTab } from "./ui/AppBottomNav";

// مسار بيبدأ بهاد ← التاب الفعّال. (أي شي مو هون = القرآن)
const TAB_PREFIXES: { prefix: string; tab: NavTab }[] = [
  { prefix: "/azkar", tab: "azkar" },
  { prefix: "/circles", tab: "circles" },
  { prefix: "/circle-requests", tab: "circles" },
  { prefix: "/joined-circle", tab: "circles" },
 { prefix: "/settings", tab: "settings" },  
];

// صفحات ما بنعرض فيها الشريط (ضيفي هون أي صفحة بدك تخفيه فيها)
const HIDDEN_PREFIXES = ["/circle-details"];

const TAB_TO_PATH: Record<NavTab, string> = {
  quran: "/quran",
  azkar: "/azkar",
  circles: "/circles",
    settings: "/settings", 
};

// "/azkar/category/morning" بيطابق "/azkar"، بس "/azkar-x" لأ
const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export default function GlobalTabBar() {
  const pathname = usePathname();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // لما تطلع الكيبورد منخبّي الشريط (وإلا بيطفو فوقها)
  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const show = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (keyboardVisible) return null;
  if (HIDDEN_PREFIXES.some((prefix) => matches(pathname, prefix))) return null;

  const activeTab =
    TAB_PREFIXES.find((item) => matches(pathname, item.prefix))?.tab ?? "quran";

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <AppBottomNav
        activeTab={activeTab}
        onTabPress={(tab) => router.navigate(TAB_TO_PATH[tab] as Href)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: THEME.spacing.xxl,
  },
});