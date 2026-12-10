import { View } from "react-native";
import { router, Tabs, usePathname, type Href } from "expo-router";

import AppBottomNav, { type NavTab } from "@/components/ui/AppBottomNav";
import { THEME } from "@/constants/theme";

// اسم الملف ↔ اسم التاب
const ROUTE_TO_TAB: Record<string, NavTab> = {
  index: "home",
  quran: "quran",
  azkar: "azkar",
  circles: "circles",
  more: "more",
};

// اسم التاب ← الرابط (للانتقال)
const TAB_TO_PATH: Record<NavTab, string> = {
  home: "/",
  quran: "/quran",
  azkar: "/azkar",
  circles: "/circles",
  more: "/more",
};

export default function TabsLayout() {
  const pathname = usePathname();
  const isMushafReader = /^\/quran\/\d+/.test(pathname);

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: THEME.colors.background },
      }}
      tabBar={({ state }) => {
        if (isMushafReader) return null;
        const activeTab =
          ROUTE_TO_TAB[state.routes[state.index].name] ?? "home";

        return (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
            }}
          >
            <AppBottomNav
              activeTab={activeTab}
              onTabPress={(tab) => {
                if (activeTab !== tab) {
                  router.navigate(TAB_TO_PATH[tab] as Href);
                }
              }}
            />
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="quran" />
      <Tabs.Screen name="azkar" />
      <Tabs.Screen name="circles" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
