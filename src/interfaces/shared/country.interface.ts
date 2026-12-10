export interface CountryOption {
  code: string; // ISO-2 e.g. "SA"
  flag: string; // Emoji flag e.g. "🇸🇦"
  dialCode: string; // e.g. "+966"
  nameAr: string;
  nameEn: string;
  minDigits: number;
  maxDigits: number;
}
