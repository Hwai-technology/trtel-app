import { Platform, Vibration } from "react-native";
import * as Notifications from "expo-notifications";

import { registerPushTokenApi } from "@/features/live-lessons/services/lesson-lifecycle.api";

export const LESSON_CHANNEL_ID = "live-lesson-turns";

async function ensureLessonNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync(LESSON_CHANNEL_ID, {
      name: "Live Lesson & Turn Alerts",
      importance: Notifications.AndroidImportance.MAX,
      sound: "default",
      vibrationPattern: [0, 350, 200, 350],
      lightColor: "#047464",
    });
  } catch {
    // Ignore on unsupported runtimes
  }
}

export async function registerDevicePushToken(authToken: string): Promise<void> {
  if (Platform.OS === "web" || !authToken) return;
  try {
    let perms = await Notifications.getPermissionsAsync();
    if (perms.status === "undetermined") {
      perms = await Notifications.requestPermissionsAsync();
    }
    if (perms.status !== "granted") return;

    await ensureLessonNotificationChannel();
    const tokenRes = await Notifications.getExpoPushTokenAsync().catch(() => null);
    if (tokenRes?.data) {
      await registerPushTokenApi(authToken, tokenRes.data).catch(() => {});
    }
  } catch {
    // Gracefully skip on Expo Go / emulators without FCM configured
  }
}

export async function triggerTurnAlertNotification(
  title: string,
  body: string,
): Promise<void> {
  try {
    if (Platform.OS !== "web") {
      Vibration.vibrate([0, 350, 150, 350]);
    }
  } catch {
    // Ignore vibration errors
  }

  if (Platform.OS === "web") return;
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== "granted") return;
    await ensureLessonNotificationChannel();
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: "default",
        ...(Platform.OS === "android" ? { channelId: LESSON_CHANNEL_ID } : {}),
      },
      trigger: null,
    });
  } catch {
    // Ignore on unsupported runtimes
  }
}
