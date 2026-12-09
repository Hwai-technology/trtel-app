import { Stack } from "expo-router";

import { THEME } from "@/constants/theme";

export const unstable_settings = {
  anchor: "index",
};

export default function QuranLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: THEME.colors.background },
      }}
    />
  );
}
