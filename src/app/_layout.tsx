import "@/core/utils/patchAndroidText";

import { useCallback, useEffect, useState } from "react";
import { BackHandler, I18nManager, Platform, View } from "react-native";
import { Stack, useNavigationContainerRef, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { THEME } from "@/constants/theme";
import AppProviders from "@/core/providers/AppProviders";
import AppSplashScreen from "@/core/components/AppSplashScreen";
import AppVersionGate from "@/core/components/AppVersionGate";
import ServiceStatusBanner from "@/core/components/ServiceStatusBanner";
import PrayerAlertModal from "@/features/prayer/components/PrayerAlertModal";
import LiveLessonAlertBanner from "@/features/live-lessons/components/LiveLessonAlertBanner";
import { useAuth } from "@/context/AuthContext";
import {
  goBackSafely,
  recordPath,
  registerNavigationRef,
} from "@/utils/navigation";

I18nManager.allowRTL(false);
if (I18nManager.isRTL) {
  I18nManager.forceRTL(false);
}

function RootNavigator({
  fontsLoaded,
  showSplash,
  onSplashFinish,
}: {
  fontsLoaded: boolean;
  showSplash: boolean;
  onSplashFinish: () => void;
}) {
  const { isAuthenticated, canAccessApp, isAdmin, isLoaded } = useAuth();
  const ready = fontsLoaded && isLoaded;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  return (
    <View style={{ flex: 1, backgroundColor: THEME.colors.primary }}>
      <StatusBar style={showSplash ? "light" : "auto"} />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: THEME.colors.background,
          },
        }}
      >
        <Stack.Protected guard={canAccessApp}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="prayer-times" />
          <Stack.Screen name="reciters" />
          <Stack.Screen name="notes" />
          <Stack.Screen name="bookmarks" />
          <Stack.Screen name="saved" />
          <Stack.Screen name="library" />
          <Stack.Screen name="daily-question" />
          <Stack.Screen name="sunnah" />
        </Stack.Protected>

        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="circle-details/[id]" />
          <Stack.Screen name="circle-requests" />
          <Stack.Screen name="joined-circle/[id]" />
          <Stack.Screen name="lesson/[sessionId]" />
        </Stack.Protected>

        <Stack.Protected guard={isAuthenticated && isAdmin}>
          <Stack.Screen name="admin" />
        </Stack.Protected>

        <Stack.Protected guard={!canAccessApp}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>

        <Stack.Screen name="about" />
      </Stack>

      {showSplash && (
        <AppSplashScreen ready={ready} onFinish={onSplashFinish} />
      )}

      {!showSplash ? <ServiceStatusBanner /> : null}
      {!showSplash ? <AppVersionGate /> : null}
      {!showSplash ? <PrayerAlertModal /> : null}
      {!showSplash ? <LiveLessonAlertBanner /> : null}
    </View>
  );
}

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

  useEffect(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);

  useEffect(() => {
    registerNavigationRef(navigationRef);
    return () => registerNavigationRef(null);
  }, [navigationRef]);

  useEffect(() => {
    recordPath(pathname);
  }, [pathname]);

  useEffect(() => {
    if (Platform.OS !== "android") return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (showSplash) return true;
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
      {loaded ? (
        <RootNavigator
          fontsLoaded={loaded}
          showSplash={showSplash}
          onSplashFinish={handleSplashFinish}
        />
      ) : (
        <View style={{ flex: 1, backgroundColor: THEME.colors.primary }}>
          <StatusBar style="light" />
          <AppSplashScreen ready={false} onFinish={handleSplashFinish} />
        </View>
      )}
    </AppProviders>
  );
}
