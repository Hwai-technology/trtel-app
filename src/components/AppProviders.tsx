import type { ReactNode } from "react";

import { SettingsProvider } from "../context/SettingsContext";
import { BookmarksProvider } from "../context/BookmarksContext";
import { SavedVersesProvider } from "../context/SavedVersesContext";
import { AzkarProgressProvider } from "../context/AzkarProgressContext";
import { DuaProgressProvider } from "../context/DuaProgressContext";
import { CustomAzkarProvider } from "../context/CustomAzkarContext";
import { CircleRequestsProvider } from "../context/CircleRequestsContext";
import { NotesProvider } from "../context/NotesContext";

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