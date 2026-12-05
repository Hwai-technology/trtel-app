import { BookmarksProvider } from "@/context/BookmarksContext";
import { NotesProvider } from "@/context/NotesContext";
import { SavedVersesProvider } from "@/context/SavedVersesContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { ReactNode } from "react";
import { AzkarProgressProvider } from "../context/AzkarProgressContext";
import { DuaProgressProvider } from "@/context/DuaProgressContext";
import { CustomAzkarProvider } from "@/context/CustomAzkarContext";
import { CircleRequestsProvider } from "@/context/CircleRequestsContext";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <BookmarksProvider>
        <SavedVersesProvider>
          <AzkarProgressProvider>
            <DuaProgressProvider>
              <CustomAzkarProvider>
                <CircleRequestsProvider>
    <NotesProvider>{children}</NotesProvider>
  </CircleRequestsProvider>
              </CustomAzkarProvider>
            </DuaProgressProvider>
          </AzkarProgressProvider>
        </SavedVersesProvider>
      </BookmarksProvider>
    </SettingsProvider>
  );
}
