import { translate } from "@/i18n";
import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export { fetchAyahTafsir } from "@/services/tafsirApi";

export const TAFSIR_SOURCE_KEY: TranslationKey = "quran.tafsirSource";
export const TAFSIR_SOURCE_NAME = translate("ar", TAFSIR_SOURCE_KEY);
