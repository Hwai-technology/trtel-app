import { useEffect } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { THEME } from "@/constants/theme";
import AppProviders from "@/components/AppProviders";
import GlobalTabBar from "@/components/GlobalTabBar";

void SplashScreen.preventAutoHideAsync();

// مؤقتاً: true = بيفتح على التطبيق، false = بيفتح على شاشة الدخول
const isLoggedIn = true;

export default function RootLayout() {
  const [loaded, error] = useFonts({
    "Tajawal-Regular": require("../assets/fonts/Tajawal-Regular.ttf"),
    "Tajawal-Medium": require("../assets/fonts/Tajawal-Medium.ttf"),
    "Tajawal-Bold": require("../assets/fonts/Tajawal-Bold.ttf"),
    Uthmanic: require("../assets/fonts/UthmanicHafs.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (error) {
    throw error;
  }

  if (!loaded) {
    return null;
  }

  return (
    <AppProviders>
      <StatusBar style="auto" />

      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: THEME.colors.background },
          }}
        >
          <Stack.Protected guard={isLoggedIn}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="notes" />
            <Stack.Screen name="bookmarks" />
            <Stack.Screen name="saved" />
            <Stack.Screen name="library" />
            <Stack.Screen name="circle-details/[id]" />
            <Stack.Screen name="circle-requests" />
            <Stack.Screen name="joined-circle/[id]" />
          </Stack.Protected>

          <Stack.Protected guard={!isLoggedIn}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>

        {/* الشريط السفلي لكل التطبيق (بعد تسجيل الدخول بس) */}
        {isLoggedIn && <GlobalTabBar />}
      </View>
    </AppProviders>
  );
}