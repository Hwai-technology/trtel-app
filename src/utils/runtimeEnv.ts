import Constants, { ExecutionEnvironment } from "expo-constants";

/**
 * Returns true when running inside Expo Go, where custom native foreground
 * playback services (e.g. expo-audio MediaSession) are not registered in the host APK.
 */
export function isExpoGoRuntime(): boolean {
  return Boolean(
    Constants.expoGoConfig ||
      Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
      Constants.appOwnership === "expo",
  );
}
