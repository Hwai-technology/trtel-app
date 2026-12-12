/**
 * Centralized external API endpoints & URL builders.
 * Each domain feature uses its own independent, specialized public API provider:
 * - Quran Text & Verse-Level Audio / Word Timing: Quran Foundation API v4 (api.quran.com)
 * - Quran Text Fallback & Tafsir: AlQuran.cloud API v1 (api.alquran.cloud)
 * - Chapter-Level Reciters, Riwayat & Ayah Timing: MP3Quran API v3 (www.mp3quran.net/api/v3)
 * - Prayer Times & Hijri Calendar: AlAdhan API v1 (api.aladhan.com)
 * - Azkar & Supplications: Hisn Al-Muslim JSON dataset
 *
 * Technical constants only — never contains user-facing text.
 */
export const API_ENDPOINTS = {
  quranCom: {
    mushafPageWords: (page: number) =>
      `https://api.quran.com/api/v4/verses/by_page/${page}?words=true&word_fields=line_number,text_uthmani,position&per_page=50`,
    recitationsList: (language: "ar" | "en" = "ar") =>
      `https://api.quran.com/api/v4/resources/recitations?language=${language}`,
    chapterRecitationWithSegments: (recitationId: number, chapterId: number) =>
      `https://api.quran.com/api/v4/chapter_recitations/${recitationId}/${chapterId}?segments=true`,
    verseAudioByAyah: (recitationId: number, verseKey: string) =>
      `https://api.quran.com/api/v4/recitations/${recitationId}/by_ayah/${encodeURIComponent(verseKey)}`,
    verseAudioCdnBase: "https://verses.quran.com/",
  },
  alquran: {
    mushafPage: (page: number) =>
      `https://api.alquran.cloud/v1/page/${page}/quran-uthmani`,
    ayahTafsirMuyassar: (surahId: number, ayahNumber: number) =>
      `https://api.alquran.cloud/v1/ayah/${surahId}:${ayahNumber}/ar.muyassar`,
  },
  mp3quran: {
    recitersArabic: "https://www.mp3quran.net/api/v3/reciters?language=ar",
    recitersEnglish: "https://www.mp3quran.net/api/v3/reciters?language=eng",
    ayatTimingReads: "https://www.mp3quran.net/api/v3/ayat_timing/reads",
    ayatTimingBySurah: (surahId: number, readId: number) =>
      `https://www.mp3quran.net/api/v3/ayat_timing?surah=${surahId}&read=${readId}`,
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
