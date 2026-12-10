/**
 * Centralized external API endpoints & URL builders.
 * Technical constants only — never contains user-facing text.
 */
export const API_ENDPOINTS = {
  quranCom: {
    mushafPageWords: (page: number) =>
      `https://api.quran.com/api/v4/verses/by_page/${page}?words=true&word_fields=line_number,text_uthmani&per_page=50`,
  },
  alquran: {
    mushafPage: (page: number) =>
      `https://api.alquran.cloud/v1/page/${page}/quran-uthmani`,
    ayahTafsirMuyassar: (surahId: number, ayahNumber: number) =>
      `https://api.alquran.cloud/v1/ayah/${surahId}:${ayahNumber}/ar.muyassar`,
  },
  mp3quran: {
    recitersArabic: "https://mp3quran.net/api/v3/reciters?language=ar",
  },
  aladhan: {
    timingsByDate: (
      dateParam: string,
      latitude: number,
      longitude: number,
      method: string,
    ) =>
      `https://api.aladhan.com/v1/timings/${dateParam}?latitude=${latitude}&longitude=${longitude}&method=${method}`,
  },
  adhkar: {
    hisnAlMuslim:
      "https://raw.githubusercontent.com/rn0x/Adhkar-json/main/adhkar.json",
  },
} as const;
