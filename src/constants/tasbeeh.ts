import { translate } from "@/i18n";
import type { TasbeehOption } from "@/interfaces/azkar/azkar.interface";

export type { TasbeehOption };

const COMMON_GROUP = translate("ar", "azkar.commonDhikr");

export const TASBEEH_PRESETS: TasbeehOption[] = [
  {
    id: "preset-subhan-bihamdih",
    text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    target: 33,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
  {
    id: "preset-subhan",
    text: "سُبْحَانَ اللَّهِ",
    target: 33,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
  {
    id: "preset-hamd",
    text: "الْحَمْدُ لِلَّهِ",
    target: 33,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
  {
    id: "preset-akbar",
    text: "اللَّهُ أَكْبَرُ",
    target: 33,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
  {
    id: "preset-tahlil",
    text: "لَا إِلَهَ إِلَّا اللَّهُ",
    target: 100,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
  {
    id: "preset-istighfar",
    text: "أَسْتَغْفِرُ اللَّهَ",
    target: 100,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
  {
    id: "preset-salat",
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    target: 10,
    group: COMMON_GROUP,
    groupKey: "azkar.commonDhikr",
  },
];
