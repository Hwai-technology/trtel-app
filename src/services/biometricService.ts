import { Platform } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

export interface BiometricCapabilities {
  supported: boolean;
  enrolled: boolean;
  available: boolean;
  types: LocalAuthentication.AuthenticationType[];
}

export async function getBiometricCapabilities(): Promise<BiometricCapabilities> {
  if (Platform.OS === "web") {
    return { supported: false, enrolled: false, available: false, types: [] };
  }

  try {
    const [supported, enrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    return {
      supported,
      enrolled,
      available: supported && enrolled,
      types,
    };
  } catch {
    return { supported: false, enrolled: false, available: false, types: [] };
  }
}

export async function authenticateWithBiometrics(
  promptMessage: string,
  cancelLabel?: string,
): Promise<boolean> {
  const caps = await getBiometricCapabilities();
  if (!caps.available) return false;

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel,
      disableDeviceFallback: false,
    });
    return Boolean(result.success);
  } catch {
    return false;
  }
}
