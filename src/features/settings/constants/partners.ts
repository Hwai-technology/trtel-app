import type { TranslationKey } from "@/interfaces/shared/i18n.interface";

export interface IslamicContentPartner {
  id: string;
  nameKey: TranslationKey;
  roleKey: TranslationKey;
  descriptionKey: TranslationKey;
  url: string;
  displayUrl: string;
  tint: string;
  color: string;
}

export const ISLAMIC_CONTENT_PARTNERS: readonly IslamicContentPartner[] = [
  {
    id: "islamhouse",
    nameKey: "about.partnerIslamHouseName",
    roleKey: "about.partnerIslamHouseRole",
    descriptionKey: "about.partnerIslamHouseDesc",
    url: "https://islamhouse.com",
    displayUrl: "islamhouse.com",
    tint: "#E3F2ED",
    color: "#047464",
  },
  {
    id: "quranenc",
    nameKey: "about.partnerQuranEncName",
    roleKey: "about.partnerQuranEncRole",
    descriptionKey: "about.partnerQuranEncDesc",
    url: "https://quranenc.com",
    displayUrl: "quranenc.com",
    tint: "#FBF1D9",
    color: "#9A6B2F",
  },
  {
    id: "hadeethenc",
    nameKey: "about.partnerHadeethEncName",
    roleKey: "about.partnerHadeethEncRole",
    descriptionKey: "about.partnerHadeethEncDesc",
    url: "https://hadeethenc.com",
    displayUrl: "hadeethenc.com",
    tint: "#DFF0F6",
    color: "#1E5F74",
  },
  {
    id: "islamiccontent-dev",
    nameKey: "about.partnerDevHubName",
    roleKey: "about.partnerDevHubRole",
    descriptionKey: "about.partnerDevHubDesc",
    url: "https://dev.islamiccontent.org",
    displayUrl: "dev.islamiccontent.org",
    tint: "#EDE8F8",
    color: "#5A3D99",
  },
  {
    id: "islamhouse-github",
    nameKey: "about.partnerGithubName",
    roleKey: "about.partnerGithubRole",
    descriptionKey: "about.partnerGithubDesc",
    url: "https://github.com/IslamHouse-API/multilingual-quran-hadith-islamic-content-database-api-hub",
    displayUrl: "github.com/IslamHouse-API",
    tint: "#EFECE0",
    color: "#3A4945",
  },
  {
    id: "core-apis",
    nameKey: "about.partnerCoreApisName",
    roleKey: "about.partnerCoreApisRole",
    descriptionKey: "about.partnerCoreApisDesc",
    url: "https://islamiccontent.org",
    displayUrl: "islamiccontent.org",
    tint: "#E3F2ED",
    color: "#0B5A4A",
  },
];
