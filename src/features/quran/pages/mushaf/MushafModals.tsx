import type { Ayah, MushafPage } from "@/constants/mushaf";
import { TAFSIR_SOURCE_NAME } from "@/constants/tafsir";
import AppBottomSheet from "@/shared/ui/AppBottomSheet";
import type { QuickActionId } from "@/shared/ui/AppQuickActions";
import AyahSheetContent from "@/features/quran/components/AyahSheetContent";
import AddNoteModal from "@/features/quran/components/AddNoteModal";
import TafsirModal from "@/features/quran/components/TafsirModal";
import FontSettingsModal from "@/features/quran/components/FontSettingsModal";

import type { Panel } from "./helpers";

type Props = {
  panel: Panel;
  selectedAyah?: Ayah;
  mushafPage: MushafPage | null;
  selectedSurahName: string;
  pageNumber: number;
  isBookmarked: boolean;
  isSaved: boolean;
  tafsirText: string | null;
  effectiveFontSize: number;
  onClose: () => void;
  onToggleFavorite: () => void;
  onQuickAction: (action: QuickActionId) => void;
  onRepeatListen: () => void;
  onSaveNote: (text: string) => void;
  onChangeFontSize: (size: number) => void;
  onSaveFontSize: () => void;
};

export default function MushafModals(props: Props) {
  const {
    panel,
    selectedAyah,
    mushafPage,
    selectedSurahName,
    isBookmarked,
    isSaved,
    tafsirText,
    effectiveFontSize,
    onClose,
    onToggleFavorite,
    onQuickAction,
    onRepeatListen,
    onSaveNote,
    onChangeFontSize,
    onSaveFontSize,
  } = props;

  return (
    <>
      {selectedAyah && mushafPage ? (
        <>
          <AppBottomSheet visible={panel === "sheet"} onClose={onClose}>
            <AyahSheetContent
              surahName={selectedSurahName}
              ayahNumber={selectedAyah.number}
              ayahText={selectedAyah.text}
              locationLabel={mushafPage.quarterLabel}
              bookmarked={isBookmarked}
              onClose={onClose}
              saved={isSaved}
              onToggleFavorite={onToggleFavorite}
              onAction={onQuickAction}
              onRepeatListen={onRepeatListen}
            />
          </AppBottomSheet>

          <AddNoteModal
            visible={panel === "note"}
            onClose={onClose}
            surahName={selectedSurahName}
            ayahNumber={selectedAyah.number}
            ayahText={selectedAyah.text}
            onSave={onSaveNote}
          />

          <TafsirModal
            visible={panel === "tafsir"}
            onClose={onClose}
            sourceName={TAFSIR_SOURCE_NAME}
            surahName={selectedSurahName}
            ayahNumber={selectedAyah.number}
            ayahText={selectedAyah.text}
            tafsir={tafsirText}
          />
        </>
      ) : null}

      <FontSettingsModal
        visible={panel === "font"}
        onClose={onClose}
        value={effectiveFontSize}
        onChange={onChangeFontSize}
        onSave={onSaveFontSize}
      />
    </>
  );
}
