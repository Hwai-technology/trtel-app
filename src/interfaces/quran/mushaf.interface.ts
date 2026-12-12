export interface Ayah {
  surahId: number;
  number: number;
  text: string;
}

export interface MushafWord {
  id: string;
  surahId: number;
  ayahNumber: number;
  /** 1-based word index within the ayah (matches Quran.com v4 segment word indices) */
  position?: number;
  text: string;
  isEndMarker: boolean;
}

export interface MushafLine {
  lineNumber: number;
  /** If a new Surah starts right before this line, its surahId is attached here */
  surahHeaderId?: number;
  showBasmala?: boolean;
  words: MushafWord[];
}

export interface MushafPage {
  page: number;
  surahId: number;
  juzLabel: string;
  juz: number;
  hizb: number;
  quarter: number;
  hizbLabel: string;
  quarterLabel: string;
  ayahs: Ayah[];
  /** Exact 15-line Madinah Mushaf layout (King Fahd Complex) */
  lines?: MushafLine[];
}

/** Raw DTO returned by AlQuran.cloud `/v1/page/:page/quran-uthmani` */
export interface AlQuranPageAyahDto {
  numberInSurah?: number;
  juz?: number;
  hizbQuarter?: number;
  text?: string;
  surah?: {
    number?: number;
  };
}
