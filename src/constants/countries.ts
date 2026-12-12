import {
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  type CountryCode,
} from "libphonenumber-js";
import isoCountries from "i18n-iso-countries";
import arLocale from "i18n-iso-countries/langs/ar.json";
import enLocale from "i18n-iso-countries/langs/en.json";

import type { CountryOption } from "@/interfaces/shared/country.interface";
import type { Locale } from "@/interfaces/shared/i18n.interface";

export type { CountryOption };

isoCountries.registerLocale(arLocale);
isoCountries.registerLocale(enLocale);

// Priority ordering for fastest discovery of Arab & commonly used regions;
// all 245 world countries come dynamically from `libphonenumber-js` + `i18n-iso-countries`.
const PRIORITY_CODES: readonly string[] = [
  "SA",
  "SY",
  "EG",
  "AE",
  "JO",
  "PS",
  "LB",
  "KW",
  "QA",
  "BH",
  "OM",
  "IQ",
  "YE",
  "MA",
  "DZ",
  "TN",
  "LY",
  "SD",
  "MR",
  "SO",
  "DJ",
  "KM",
  "ES",
  "TR",
  "DE",
  "GB",
  "FR",
  "US",
  "CA",
  "MY",
  "ID",
  "PK",
];

const PRIORITY_RANK = new Map(PRIORITY_CODES.map((c, idx) => [c, idx]));

function codeToFlag(iso2: string): string {
  return iso2
    .toUpperCase()
    .replace(/[A-Z]/g, (ch) =>
      String.fromCodePoint(0x1f1e6 + ch.charCodeAt(0) - 65),
    );
}

function buildAllCountries(): CountryOption[] {
  const allIsoCodes = getCountries();

  const list: CountryOption[] = allIsoCodes.map((code) => {
    const dialCode = `+${getCountryCallingCode(code)}`;
    const nameEn =
      code === "SY"
        ? "Syria"
        : code === "PS"
          ? "Palestine"
          : isoCountries.getName(code, "en") || code;
    const nameAr =
      code === "SY"
        ? "سوريا"
        : code === "PS"
          ? "فلسطين"
          : isoCountries.getName(code, "ar") || nameEn;

    return {
      code,
      flag: codeToFlag(code),
      dialCode,
      nameAr,
      nameEn,
      minDigits: 5,
      maxDigits: 15,
    };
  });

  list.sort((a, b) => {
    const ra = PRIORITY_RANK.get(a.code);
    const rb = PRIORITY_RANK.get(b.code);
    if (ra !== undefined && rb !== undefined) return ra - rb;
    if (ra !== undefined) return -1;
    if (rb !== undefined) return 1;
    return a.nameEn.localeCompare(b.nameEn);
  });

  return list;
}

export const COUNTRIES: CountryOption[] = buildAllCountries();

export const DEFAULT_COUNTRY: CountryOption =
  COUNTRIES.find((c) => c.code === "SA") ?? COUNTRIES[0];

export function findCountryByIsoCode(
  isoCode?: string | null,
): CountryOption | undefined {
  const normalized = String(isoCode ?? "").trim().toUpperCase();
  if (!normalized) return undefined;
  return COUNTRIES.find((c) => c.code === normalized);
}

export function getCountryName(country: CountryOption, locale: Locale): string {
  return locale === "en" ? country.nameEn : country.nameAr;
}

export function normalizeLocalPhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, "").replace(/^0+/, "");
}

export function formatE164Phone(
  country: CountryOption,
  localNumber: string,
): string {
  const digits = normalizeLocalPhoneDigits(localNumber);
  return digits ? `${country.dialCode}${digits}` : "";
}

export function isValidPhoneForCountry(
  country: CountryOption,
  localNumber: string,
): boolean {
  const e164 = formatE164Phone(country, localNumber);
  if (!e164) return false;
  try {
    return isValidPhoneNumber(e164, country.code as CountryCode);
  } catch {
    const digits = normalizeLocalPhoneDigits(localNumber);
    return digits.length >= 6 && digits.length <= 15;
  }
}
