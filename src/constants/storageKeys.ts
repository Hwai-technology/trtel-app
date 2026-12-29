/**
 * Centralized AsyncStorage & cache key registry.
 * Prevents key collisions and scattered magic strings across contexts and services.
 */
export const STORAGE_KEYS = {
  auth: {
    session: "tarteel.auth.session",
    guestMode: "tarteel.auth.guestMode",
    biometricEnabled: "tarteel.auth.biometricEnabled",
    biometricSession: "tarteel.auth.biometricSession",
  },
  settings: {
    fontSize: "tarteel.fontSize",
    locale: "tarteel.locale",
    devModeConfig: "tarteel.devModeConfig",
    mushafViewMode: "tarteel.mushafViewMode",
  },
  quran: {
    bookmarks: "tarteel.bookmarks",
    readingBookmark: "tarteel.readingBookmark",
    notes: "tarteel.notes",
    savedVerses: "tarteel.savedVerses",
    favReciters: "tarteel:fav-reciters",
    favSurahs: "tarteel:fav-surahs",
    lastReciterChoice: "tarteel:last-reciter-choice",
    savedRecordings: "tarteel:saved-recordings",
    downloadedSurahs: "tarteel:downloaded-surahs",
  },
  prayer: {
    location: "tarteel:prayer-location",
    data: "tarteel:prayer-data",
    prefs: "tarteel:prayer-prefs",
    permissionsPrompted: "tarteel:prayer-permissions-prompted:v1",
    triggeredAlerts: "tarteel:prayer-triggered-alerts:v1",
  },
  azkar: {
    customAzkar: "tarteel.customAzkar",
  },
  cache: {
    mushafPagePrefix: "tarteel:mushaf-page:v1:",
    tafsirPrefix: "tarteel:tafsir:v1:",
    recitersList: "tarteel:reciters-list:v3",
    ayatTimingReads: "tarteel:ayat-timing-reads:v1",
    ayatTimingPrefix: "tarteel:ayat-timing:v1:",
    quranComRecitations: "tarteel:qurancom-recitations:v1",
    quranComTimingPrefix: "tarteel:qurancom-timing:v1:",
    prayerTimesPrefix: "tarteel:prayer-times-cache:v1:",
    adhkarList: "tarteel:adhkar-hisn-api:v1",
  },
  knowledge: {
    answeredDaily: "tarteel:answered-questions-daily",
    seenReminders: "tarteel:seen-reminders",
  },
} as const;
