export type Ayah = {
  surahId: number;
  number: number;
  text: string;
};

export type MushafPage = {
  page: number;
  surahId: number;
  juzLabel: string;
  juz: number;
  hizb: number;
  quarter: number;
  hizbLabel: string;
  quarterLabel: string;
  ayahs: Ayah[];
};

export const BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ";
