import { ReactNode, useEffect } from "react";
import { hydrateDevModeConfig } from "@/core/config/devMode";
import { AuthProvider } from "@/context/AuthContext";
import { BookmarksProvider } from "@/context/BookmarksContext";
import { NotesProvider } from "@/context/NotesContext";
import { SavedVersesProvider } from "@/context/SavedVersesContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { AzkarProgressProvider } from "@/context/AzkarProgressContext";
import { DuaProgressProvider } from "@/context/DuaProgressContext";
import { CustomAzkarProvider } from "@/context/CustomAzkarContext";
import { CircleRequestsProvider } from "@/context/CircleRequestsContext";
import { PrayerTimesProvider } from "@/context/PrayerTimesContext";
import { QuranAudioProvider } from "@/context/QuranAudioContext";

export default function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    void hydrateDevModeConfig();
  }, []);

  return (
    <SettingsProvider>
      <AuthProvider>
        <BookmarksProvider>
        <SavedVersesProvider>
          <AzkarProgressProvider>
            <DuaProgressProvider>
              <CustomAzkarProvider>
                <CircleRequestsProvider>
                  <PrayerTimesProvider>
                    <QuranAudioProvider>
                      <NotesProvider>{children}</NotesProvider>
                    </QuranAudioProvider>
                  </PrayerTimesProvider>
                </CircleRequestsProvider>
              </CustomAzkarProvider>
            </DuaProgressProvider>
          </AzkarProgressProvider>
        </SavedVersesProvider>
        </BookmarksProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}
