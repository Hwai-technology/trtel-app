import { createContext, useContext, type ReactNode } from "react";

import { usePersistedState } from "../hooks/usePersistedState";

export const FONT_SIZE_MIN = 18;
export const FONT_SIZE_MAX = 36;
export const FONT_SIZE_DEFAULT = 24;

type SettingsContextValue = {
  fontSize: number;
  setFontSize: (size: number) => void;
  lightMode: boolean; // true = فاتح
  setLightMode: (value: boolean) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (value: boolean) => void;
  azkarReminders: boolean;
  setAzkarReminders: (value: boolean) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSize] = usePersistedState("tarteel.fontSize", FONT_SIZE_DEFAULT);
  const [lightMode, setLightMode] = usePersistedState("tarteel.lightMode", true);
  const [notificationsEnabled, setNotificationsEnabled] = usePersistedState(
    "tarteel.notifications",
    true,
  );
  const [azkarReminders, setAzkarReminders] = usePersistedState(
    "tarteel.azkarReminders",
    true,
  );

  return (
    <SettingsContext.Provider
      value={{
        fontSize,
        setFontSize,
        lightMode,
        setLightMode,
        notificationsEnabled,
        setNotificationsEnabled,
        azkarReminders,
        setAzkarReminders,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings لازم تنستخدم داخل SettingsProvider");
  }
  return context;
}