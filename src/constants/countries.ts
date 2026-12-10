import type { CountryOption } from "@/interfaces/shared/country.interface";
import type { Locale } from "@/interfaces/shared/i18n.interface";

export type { CountryOption };

export const COUNTRIES: CountryOption[] = [
  { code: "SA", flag: "🇸🇦", dialCode: "+966", nameAr: "السعودية", nameEn: "Saudi Arabia", minDigits: 9, maxDigits: 9 },
  { code: "EG", flag: "🇪🇬", dialCode: "+20", nameAr: "مصر", nameEn: "Egypt", minDigits: 10, maxDigits: 10 },
  { code: "AE", flag: "🇦🇪", dialCode: "+971", nameAr: "الإمارات", nameEn: "United Arab Emirates", minDigits: 9, maxDigits: 9 },
  { code: "JO", flag: "🇯🇴", dialCode: "+962", nameAr: "الأردن", nameEn: "Jordan", minDigits: 9, maxDigits: 9 },
  { code: "PS", flag: "🇵🇸", dialCode: "+970", nameAr: "فلسطين", nameEn: "Palestine", minDigits: 9, maxDigits: 9 },
  { code: "SY", flag: "🇸🇾", dialCode: "+963", nameAr: "سوريا", nameEn: "Syria", minDigits: 9, maxDigits: 9 },
  { code: "LB", flag: "🇱🇧", dialCode: "+961", nameAr: "لبنان", nameEn: "Lebanon", minDigits: 7, maxDigits: 8 },
  { code: "KW", flag: "🇰🇼", dialCode: "+965", nameAr: "الكويت", nameEn: "Kuwait", minDigits: 8, maxDigits: 8 },
  { code: "QA", flag: "🇶🇦", dialCode: "+974", nameAr: "قطر", nameEn: "Qatar", minDigits: 8, maxDigits: 8 },
  { code: "BH", flag: "🇧🇭", dialCode: "+973", nameAr: "البحرين", nameEn: "Bahrain", minDigits: 8, maxDigits: 8 },
  { code: "OM", flag: "🇴🇲", dialCode: "+968", nameAr: "عُمان", nameEn: "Oman", minDigits: 8, maxDigits: 8 },
  { code: "IQ", flag: "🇮🇶", dialCode: "+964", nameAr: "العراق", nameEn: "Iraq", minDigits: 10, maxDigits: 10 },
  { code: "YE", flag: "🇾🇪", dialCode: "+967", nameAr: "اليمن", nameEn: "Yemen", minDigits: 9, maxDigits: 9 },
  { code: "MA", flag: "🇲🇦", dialCode: "+212", nameAr: "المغرب", nameEn: "Morocco", minDigits: 9, maxDigits: 9 },
  { code: "DZ", flag: "🇩🇿", dialCode: "+213", nameAr: "الجزائر", nameEn: "Algeria", minDigits: 9, maxDigits: 9 },
  { code: "TN", flag: "🇹🇳", dialCode: "+216", nameAr: "تونس", nameEn: "Tunisia", minDigits: 8, maxDigits: 8 },
  { code: "LY", flag: "🇱🇾", dialCode: "+218", nameAr: "ليبيا", nameEn: "Libya", minDigits: 9, maxDigits: 9 },
  { code: "SD", flag: "🇸🇩", dialCode: "+249", nameAr: "السودان", nameEn: "Sudan", minDigits: 9, maxDigits: 9 },
  { code: "TR", flag: "🇹🇷", dialCode: "+90", nameAr: "تركيا", nameEn: "Turkey", minDigits: 10, maxDigits: 10 },
  { code: "DE", flag: "🇩🇪", dialCode: "+49", nameAr: "ألمانيا", nameEn: "Germany", minDigits: 10, maxDigits: 11 },
  { code: "GB", flag: "🇬🇧", dialCode: "+44", nameAr: "بريطانيا", nameEn: "United Kingdom", minDigits: 10, maxDigits: 10 },
  { code: "FR", flag: "🇫🇷", dialCode: "+33", nameAr: "فرنسا", nameEn: "France", minDigits: 9, maxDigits: 9 },
  { code: "US", flag: "🇺🇸", dialCode: "+1", nameAr: "الولايات المتحدة", nameEn: "United States", minDigits: 10, maxDigits: 10 },
  { code: "CA", flag: "🇨🇦", dialCode: "+1", nameAr: "كندا", nameEn: "Canada", minDigits: 10, maxDigits: 10 },
  { code: "MY", flag: "🇲🇾", dialCode: "+60", nameAr: "ماليزيا", nameEn: "Malaysia", minDigits: 9, maxDigits: 10 },
  { code: "ID", flag: "🇮🇩", dialCode: "+62", nameAr: "إندونيسيا", nameEn: "Indonesia", minDigits: 9, maxDigits: 12 },
  { code: "PK", flag: "🇵🇰", dialCode: "+92", nameAr: "باكستان", nameEn: "Pakistan", minDigits: 10, maxDigits: 10 },
];

export const DEFAULT_COUNTRY: CountryOption = COUNTRIES[0];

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
  const digits = normalizeLocalPhoneDigits(localNumber);
  return digits.length >= country.minDigits && digits.length <= country.maxDigits;
}
