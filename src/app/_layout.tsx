import { useCallback, useEffect, useState } from "react";
import { BackHandler, Platform, View } from "react-native";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { THEME } from "@/constants/theme";
import AppProviders from "@/components/AppProviders";
import AppSplashScreen from "@/components/AppSplashScreen";

// مؤقتاً: false = بيفتح على اللوغ إن، true = بيفتح على التابات
// لاحقاً منبدلها بحالة تسجيل الدخول الحقيقية
const isLoggedIn = true;

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [loaded, error] = useFonts({
    "Tajawal-Regular": require("../assets/fonts/Tajawal-Regular.ttf"),
    "Tajawal-Medium": require("../assets/fonts/Tajawal-Medium.ttf"),
    "Tajawal-Bold": require("../assets/fonts/Tajawal-Bold.ttf"),
    Uthmanic: require("../assets/fonts/UthmanicHafs.ttf"),
  });

  // Hide the default Expo Go / native splash immediately so our custom Tarteel splash renders right away
  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Ensure Android hardware back button navigates back through app history
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (showSplash) {
          return true;
        }
        if (router.canGoBack()) {
          router.back();
          return true;
        }
        return false;
      },
    );

    return () => subscription.remove();
  }, [showSplash]);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (error) {
    throw error;
  }

  return (
    <AppProviders>
      <View style={{ flex: 1, backgroundColor: THEME.colors.primary }}>
        <StatusBar style={showSplash ? "light" : "auto"} />

        {loaded ? (
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: {
                backgroundColor: THEME.colors.background,
              },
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
        ) : null}

        {showSplash && (
          <AppSplashScreen ready={loaded} onFinish={handleSplashFinish} />
        )}
      </View>
    </AppProviders>
  );
}
