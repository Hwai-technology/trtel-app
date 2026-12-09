import { useCallback, useEffect, useState } from "react";
import { BackHandler, I18nManager, Platform, View } from "react-native";
import { Stack, useNavigationContainerRef, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { THEME } from "@/constants/theme";
import AppProviders from "@/components/AppProviders";
import AppSplashScreen from "@/components/AppSplashScreen";
import {
  goBackSafely,
  recordPath,
  registerNavigationRef,
} from "@/utils/navigation";

// Ensure Arabic RTL direction is enabled
I18nManager.allowRTL(true);

// مؤقتاً: false = بيفتح على اللوغ إن، true = بيفتح على التابات
// لاحقاً منبدلها بحالة تسجيل الدخول الحقيقية
const isLoggedIn = true;

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const navigationRef = useNavigationContainerRef();
  const pathname = usePathname();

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

  // Register navigation ref & record route history globally for all screens
  useEffect(() => {
    registerNavigationRef(navigationRef);
    return () => registerNavigationRef(null);
  }, [navigationRef]);

  useEffect(() => {
    recordPath(pathname);
  }, [pathname]);

  // Global Android hardware back button handler across every page
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (showSplash) {
          return true;
        }
        return goBackSafely();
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
              <Stack.Screen name="prayer-times" />
              <Stack.Screen name="reciters" />
              <Stack.Screen name="admin" />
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
