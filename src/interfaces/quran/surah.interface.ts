export type RevelationType = "makki" | "madani";

export interface Surah {
  id: number;
  name: string;
  englishName?: string;
  versesCount: number;
  page: number;
  type: RevelationType;
  isFavorite?: boolean;
  isTodaysWird?: boolean;
}
