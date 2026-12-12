import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type {
  ActiveTrack,
  DownloadedSurah,
  LastReciterChoice,
  Mp3QuranReciterDto,
  SurahTimingData,
} from "../../src/interfaces/quran/audio.interface";
import {
  buildTrackKey,
  createRecitationPlaybackController,
  normalizeMp3QuranReciters,
  resolveActiveTimingPosition,
  resolveAndValidateSurahAudio,
  restorePersistedRecitation,
} from "../../src/services/recitationIdentity";

const SAMPLE_MP3QURAN_DTOS: Mp3QuranReciterDto[] = [
  {
    id: 123,
    name: "مشاري العفاسي",
    letter: "م",
    image: "https://cdn.mp3quran.net/images/mishary-alafasy.jpg",
    moshaf: [
      {
        id: 123,
        name: "حفص عن عاصم - مرتل",
        rewaya_id: 1,
        moshaf_type: 11,
        server: "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/",
        surah_total: 114,
        surah_list: "1,2,18,36,67,114",
      },
      {
        id: 124,
        name: "الدوري عن الكسائي - مرتل",
        rewaya_id: 4,
        moshaf_type: 41,
        server: "https://cdn.mp3quran.net/audio/mishary-alafasy/r2/",
        surah_total: 4,
        surah_list: "1,2,18,36",
      },
    ],
  },
  {
    id: 51,
    name: "عبدالباسط عبدالصمد",
    letter: "ع",
    image: "https://cdn.mp3quran.net/images/abdulbasit.jpg",
    moshaf: [
      {
        id: 53,
        name: "حفص عن عاصم - مرتل",
        rewaya_id: 1,
        moshaf_type: 11,
        server: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/",
        surah_total: 114,
        surah_list: "1,2,18,36,67,114",
      },
      {
        id: 52,
        name: "ورش عن نافع - مرتل",
        rewaya_id: 2,
        moshaf_type: 21,
        server: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/",
        surah_total: 114,
        surah_list: "1,2,18,36,67,114",
      },
      {
        id: 51,
        name: "حفص عن عاصم - المصحف المجود",
        rewaya_id: 1,
        moshaf_type: 12,
        server: "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/",
        surah_total: 114,
        surah_list: "1,2,18,36,67,114",
      },
    ],
  },
  {
    id: 118,
    name: "محمود خليل الحصري",
    letter: "م",
    image: "https://cdn.mp3quran.net/images/husary.jpg",
    moshaf: [
      {
        id: 118,
        name: "حفص عن عاصم - مرتل",
        rewaya_id: 1,
        moshaf_type: 11,
        server: "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/",
        surah_total: 114,
        surah_list: "1,2,18,36,67,114",
      },
      {
        id: 120,
        name: "ورش عن نافع - مرتل",
        rewaya_id: 2,
        moshaf_type: 21,
        server: "https://cdn.mp3quran.net/audio/mahmoud-husary/r3/",
        surah_total: 114,
        surah_list: "1,2,18,36",
      },
    ],
  },
  // Malformed entry that must be rejected rather than fabricating IDs
  {
    id: 999,
    name: "قارئ غير صالح",
    moshaf: [
      {
        id: 0,
        name: "بدون معرّف",
        server: "http://insecure.example.com/",
        surah_list: "",
      },
    ],
  },
];

function createMockPlayer() {
  const events: string[] = [];
  let loadedTrack: ActiveTrack | null = null;
  let resetCount = 0;

  return {
    get loadedTrack() {
      return loadedTrack;
    },
    get resetCount() {
      return resetCount;
    },
    get events() {
      return events;
    },
    adapter: {
      resetAndPause: () => {
        resetCount += 1;
        loadedTrack = null;
        events.push("reset");
      },
      loadAndPlay: async (track: ActiveTrack) => {
        loadedTrack = track;
        events.push(`play:${track.reciterId}:${track.moshafId}:${track.surahId}`);
      },
    },
  };
}

describe("Quran Reciter Identity, Audio Mapping, and Timing Sync", () => {
  const catalog = normalizeMp3QuranReciters(SAMPLE_MP3QURAN_DTOS);

  it("normalizes MP3Quran API v3 DTOs strictly and rejects malformed entries", () => {
    assert.equal(catalog.length, 3);
    assert.equal(
      catalog.some((r) => r.id === 999),
      false,
    );

    const basit = catalog.find((r) => r.id === 51);
    assert.ok(basit);
    if (!basit) throw new Error("Expected Abdul Basit reciter");
    assert.equal(basit.moshafs.length, 3);
    assert.ok(basit.moshafs.every((m) => m.reciterId === 51));
    assert.equal(basit.moshafs.find((m) => m.id === 52)?.rewayaId, 2);
    assert.equal(basit.moshafs.find((m) => m.id === 52)?.riwayah, "ورش عن نافع");
    assert.equal(basit.moshafs.find((m) => m.id === 51)?.style, "المصحف المجود");
  });

  it("1. Select Reciter A and verify Reciter A's exact audio plays", async () => {
    const mockPlayer = createMockPlayer();
    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: async () => true,
      player: mockPlayer.adapter,
    });

    const res = await controller.playRecitationSurah(123, 123, 1);
    assert.equal(res.ok, true);
    assert.equal(
      mockPlayer.loadedTrack?.audioUrl,
      "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/001.mp3",
    );
    assert.equal(controller.getState().currentTrack?.reciterId, 123);
    assert.equal(controller.getState().currentTrack?.moshafId, 123);
    assert.equal(
      controller.getState().currentTrack?.reciterName,
      "مشاري العفاسي",
    );
  });

  it("2. Change from Reciter A to Reciter B and verify Reciter B's audio plays with previous source reset", async () => {
    const mockPlayer = createMockPlayer();
    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: async () => true,
      player: mockPlayer.adapter,
    });

    await controller.playRecitationSurah(123, 123, 1);
    const resB = await controller.playRecitationSurah(51, 53, 1);

    assert.equal(resB.ok, true);
    assert.equal(mockPlayer.resetCount, 2);
    assert.equal(
      mockPlayer.loadedTrack?.audioUrl,
      "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/001.mp3",
    );
    assert.equal(controller.getState().currentTrack?.reciterId, 51);
    assert.equal(
      controller.getState().currentTrack?.reciterName,
      "عبدالباسط عبدالصمد",
    );
  });

  it("3. Rapidly switch A -> B -> C with out-of-order delayed responses; obsolete requests cannot overwrite C", async () => {
    const mockPlayer = createMockPlayer();
    const delaysByUrl: Record<string, number> = {
      "https://cdn.mp3quran.net/audio/mishary-alafasy/r1/001.mp3": 90,
      "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/001.mp3": 50,
      "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/001.mp3": 10,
    };
    const abortedUrls: string[] = [];

    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: (url, signal) =>
        new Promise((resolve) => {
          const timer = setTimeout(() => resolve(true), delaysByUrl[url] ?? 10);
          signal.addEventListener(
            "abort",
            () => {
              clearTimeout(timer);
              abortedUrls.push(url);
              resolve(false);
            },
            { once: true },
          );
        }),
      player: mockPlayer.adapter,
    });

    const pA = controller.playRecitationSurah(123, 123, 1);
    const pB = controller.playRecitationSurah(51, 53, 1);
    const pC = controller.playRecitationSurah(118, 118, 1);

    await Promise.all([pA, pB, pC]);

    assert.equal(abortedUrls.length, 2);
    assert.equal(controller.getState().currentTrack?.reciterId, 118);
    assert.equal(controller.getState().currentTrack?.moshafId, 118);
    assert.equal(
      mockPlayer.loadedTrack?.audioUrl,
      "https://cdn.mp3quran.net/audio/mahmoud-husary/r1/001.mp3",
    );
    assert.deepEqual(
      mockPlayer.events.filter((e) => e.startsWith("play:")),
      ["play:118:118:1"],
    );
  });

  it("4. Select two different Riwayat of the same reciter and prevent download-key collision", async () => {
    const mockPlayer = createMockPlayer();
    // Simulate an offline download for Abdul Basit Hafs (moshaf 53) AND a legacy reciter-only key "51-1"
    const downloads: Record<string, DownloadedSurah> = {
      [buildTrackKey(51, 1, 53)]: {
        key: buildTrackKey(51, 1, 53),
        reciterId: 51,
        moshafId: 53,
        reciterName: "عبدالباسط عبدالصمد",
        riwayah: "حفص عن عاصم - مرتل",
        surahId: 1,
        surahName: "سورة الفاتحة",
        localUri: "file:///offline/51-53-1.mp3",
        sizeBytes: 120000,
        downloadedAt: Date.now(),
      },
      // Legacy key without moshafId must NEVER hijack Warsh (moshaf 52)
      "51-1": {
        key: "51-1",
        reciterId: 51,
        moshafId: 53,
        reciterName: "عبدالباسط عبدالصمد",
        riwayah: "حفص عن عاصم - مرتل",
        surahId: 1,
        surahName: "سورة الفاتحة",
        localUri: "file:///offline/legacy-hafs-51-1.mp3",
        sizeBytes: 120000,
        downloadedAt: Date.now(),
      },
    };

    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getDownloads: () => downloads,
      isLocalFileAvailable: () => true,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: async () => true,
      player: mockPlayer.adapter,
    });

    // Play Hafs (moshaf 53) -> uses matching offline Hafs file
    const hafsRes = await controller.playRecitationSurah(51, 53, 1);
    assert.equal(hafsRes.ok, true);
    assert.equal(mockPlayer.loadedTrack?.audioUrl, "file:///offline/51-53-1.mp3");
    assert.equal(mockPlayer.loadedTrack?.moshafId, 53);

    // Switch to Warsh (moshaf 52) -> MUST play Warsh remote server, NOT Hafs offline file!
    const warshRes = await controller.playRecitationSurah(51, 52, 1);
    assert.equal(warshRes.ok, true);
    assert.equal(
      mockPlayer.loadedTrack?.audioUrl,
      "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/001.mp3",
    );
    assert.equal(mockPlayer.loadedTrack?.isOffline, false);
    assert.equal(mockPlayer.loadedTrack?.moshafId, 52);
    assert.equal(mockPlayer.loadedTrack?.rewayaId, 2);
  });

  it("5. Reload persistence restores exact reciter+Riwayah and never silently substitutes invalid persisted IDs", async () => {
    let persisted: LastReciterChoice | null = null;
    const mockPlayer1 = createMockPlayer();

    const controller1 = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      persistSelection: (choice) => {
        persisted = choice;
      },
      loadPersistedSelection: () => persisted,
      verifyRemoteUrl: async () => true,
      player: mockPlayer1.adapter,
    });

    await controller1.playRecitationSurah(51, 52, 18);
    assert.deepEqual(persisted, {
      reciterId: 51,
      moshafId: 52,
      recitationKey: "51:52",
      rewayaId: 2,
    });

    // Simulate app reload with a fresh controller reading persisted selection
    const mockPlayer2 = createMockPlayer();
    const controller2 = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      loadPersistedSelection: () => persisted,
      verifyRemoteUrl: async () => true,
      player: mockPlayer2.adapter,
    });

    const restored = controller2.restoreSelection();
    assert.ok(restored);
    if (!restored) throw new Error("Expected restored recitation");
    assert.equal(restored.reciter.id, 51);
    assert.equal(restored.moshaf.id, 52);

    const playAfterReload = await controller2.switchSurah(18);
    assert.equal(playAfterReload.ok, true);
    assert.equal(
      mockPlayer2.loadedTrack?.audioUrl,
      "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/018.mp3",
    );

    // Legacy fake moshafId (e.g. old 5102) MUST return null, never silently fall back to moshaf 53
    const invalidRestore = restorePersistedRecitation(catalog, {
      reciterId: 51,
      moshafId: 5102,
    });
    assert.equal(invalidRestore, null);
  });

  it("6. Changing reciter atomically updates displayed name, image, and Riwayah from the same record", async () => {
    const mockPlayer = createMockPlayer();
    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: async () => true,
      player: mockPlayer.adapter,
    });

    await controller.playRecitationSurah(123, 123, 1);
    const trackA = controller.getState().currentTrack;
    assert.equal(trackA?.reciterName, "مشاري العفاسي");
    assert.equal(
      trackA?.reciterImageUrl,
      "https://cdn.mp3quran.net/images/mishary-alafasy.jpg",
    );
    assert.equal(trackA?.riwayah, "حفص عن عاصم - مرتل");

    await controller.playRecitationSurah(51, 51, 1);
    const trackB = controller.getState().currentTrack;
    assert.equal(trackB?.reciterName, "عبدالباسط عبدالصمد");
    assert.equal(
      trackB?.reciterImageUrl,
      "https://cdn.mp3quran.net/images/abdulbasit.jpg",
    );
    assert.equal(trackB?.riwayah, "حفص عن عاصم - المصحف المجود");
    assert.equal(trackB?.style, "المصحف المجود");
  });

  it("7. Unavailable surah or unreachable audio file raises explicit error, preserves selection, and never falls back to another reciter", async () => {
    const mockPlayer = createMockPlayer();
    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: async (url) => !url.includes("067.mp3"),
      player: mockPlayer.adapter,
    });

    // Play Reciter A first
    await controller.playRecitationSurah(123, 123, 1);

    // Case 7a: Surah 114 is NOT in Al-Afasy Al-Duri (moshaf 124) surahList
    const unsupportedRes = await controller.playRecitationSurah(123, 124, 114);
    assert.equal(unsupportedRes.ok, false);
    if (!unsupportedRes.ok) {
      assert.equal(unsupportedRes.errorCode, "errors.recitationUnavailable");
    }
    assert.equal(controller.getState().selectedRecitation?.moshaf.id, 124);
    assert.equal(controller.getState().currentTrack, null);
    assert.equal(mockPlayer.loadedTrack, null);

    // Case 7b: Surah 67 is in Husary's list, but remote server returns 404 (unreachable)
    const unreachableRes = await controller.playRecitationSurah(118, 118, 67);
    assert.equal(unreachableRes.ok, false);
    if (!unreachableRes.ok) {
      assert.equal(unreachableRes.errorCode, "errors.recitationUnavailable");
    }
    assert.equal(controller.getState().selectedRecitation?.reciter.id, 118);
    assert.equal(controller.getState().currentTrack, null);
    assert.equal(mockPlayer.loadedTrack, null);

    // Case 7c: Mismatched (reciter, moshaf) object passed directly is rejected
    const afasy = catalog.find((r) => r.id === 123)!;
    const basitMoshaf = catalog.find((r) => r.id === 51)!.moshafs[0];
    const mismatchRes = resolveAndValidateSurahAudio({
      reciter: afasy,
      moshaf: basitMoshaf,
      surahId: 1,
      surahName: "سورة الفاتحة",
    });
    assert.equal(mismatchRes.ok, false);
    if (!mismatchRes.ok) {
      assert.equal(mismatchRes.errorCode, "errors.audioIdentityMismatch");
    }
  });

  it("8. Switching surahs preserves the selected reciter and Riwayah", async () => {
    const mockPlayer = createMockPlayer();
    const controller = createRecitationPlaybackController({
      getCatalog: () => catalog,
      getSurahName: (id) => `سورة ${id}`,
      verifyRemoteUrl: async () => true,
      player: mockPlayer.adapter,
    });

    await controller.playRecitationSurah(51, 52, 1);
    const nextRes = await controller.switchSurah(36);

    assert.equal(nextRes.ok, true);
    assert.equal(controller.getState().selectedRecitation?.reciter.id, 51);
    assert.equal(controller.getState().selectedRecitation?.moshaf.id, 52);
    assert.equal(
      mockPlayer.loadedTrack?.audioUrl,
      "https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/036.mp3",
    );
    assert.equal(controller.getState().currentTrack?.surahId, 36);
  });

  it("9. Real-time millisecond ayah & word timing stays aligned without lag", () => {
    const timings: SurahTimingData = {
      surahId: 1,
      reciterId: 123,
      moshafId: 123,
      source: "qurancom",
      ayahs: [
        {
          ayahNumber: 1,
          startMs: 0,
          endMs: 6090,
          segments: [
            { wordPosition: 1, startMs: 0, endMs: 580 },
            { wordPosition: 2, startMs: 580, endMs: 1409 },
            { wordPosition: 3, startMs: 1409, endMs: 2502 },
            { wordPosition: 4, startMs: 2502, endMs: 5840 },
          ],
        },
        {
          ayahNumber: 2,
          startMs: 6090,
          endMs: 11680,
          segments: [
            { wordPosition: 1, startMs: 6090, endMs: 7025 },
            { wordPosition: 2, startMs: 7025, endMs: 7885 },
          ],
        },
      ],
    };

    // At 540ms + 80ms lead = 620ms -> smoothly advances to word 2 right as reciter starts it
    const p1 = resolveActiveTimingPosition(timings, 540, 80);
    assert.deepEqual(p1, { surahId: 1, ayahNumber: 1, wordPosition: 2 });

    // At 6050ms + 80ms lead = 6130ms -> transitions cleanly into Ayah 2 Word 1 with zero lag
    const p2 = resolveActiveTimingPosition(timings, 6050, 80);
    assert.deepEqual(p2, { surahId: 1, ayahNumber: 2, wordPosition: 1 });
  });
});
