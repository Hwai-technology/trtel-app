import { Tabs } from "expo-router";

import { THEME } from "@/constants/theme";

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="quran"
      tabBar={() => null}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: THEME.colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="quran" />
      <Tabs.Screen name="azkar" />
      <Tabs.Screen name="circles" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}