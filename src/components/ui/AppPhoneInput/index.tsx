import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { ChevronDown, Search, X } from "lucide-react-native";

import AppBottomSheet from "@/components/ui/AppBottomSheet";
import AppInput from "@/components/ui/AppInput";
import {
  COUNTRIES,
  getCountryName,
  type CountryOption,
} from "@/constants/countries";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { normalizeArabic } from "@/utils/arabic";

import { styles } from "./styles";

type AppPhoneInputProps = {
  country: CountryOption;
  onSelectCountry: (country: CountryOption) => void;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export default function AppPhoneInput({
  country,
  onSelectCountry,
  value,
  onChangeText,
  placeholder,
}: AppPhoneInputProps) {
  const { t, locale } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filteredCountries = useMemo(() => {
    const q = normalizeArabic(query.trim().toLowerCase());
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        normalizeArabic(c.nameAr).includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <>
      <View style={[styles.wrapper, focused && styles.wrapperFocused]}>
        <Pressable
          style={styles.countryBtn}
          onPress={() => setPickerOpen(true)}
        >
          <Text style={styles.flag}>{country.flag}</Text>
          <Text style={styles.dialCode}>{country.dialCode}</Text>
          <ChevronDown size={14} color={THEME.colors.textSecondary} />
        </Pressable>

        <TextInput
          value={value}
          onChangeText={(raw) => onChangeText(raw.replace(/[^\d\s-]/g, ""))}
          placeholder={placeholder ?? t("phone.placeholder")}
          placeholderTextColor={THEME.colors.textSecondary}
          keyboardType="phone-pad"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
        />
      </View>

      <AppBottomSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
      >
        <View style={styles.sheetContainer}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{t("phone.selectCountry")}</Text>
            <Pressable onPress={() => setPickerOpen(false)} hitSlop={8}>
              <X size={18} color={THEME.colors.textSecondary} />
            </Pressable>
          </View>

          <AppInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("phone.searchCountry")}
            icon={<Search size={18} color={THEME.colors.textSecondary} />}
          />

          <FlatList
            data={filteredCountries}
            keyExtractor={(item) => item.code}
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const active = item.code === country.code;
              return (
                <Pressable
                  style={[styles.row, active && styles.rowActive]}
                  onPress={() => {
                    onSelectCountry(item);
                    setPickerOpen(false);
                    setQuery("");
                  }}
                >
                  <View style={styles.rowRight}>
                    <Text style={styles.flag}>{item.flag}</Text>
                    <Text style={styles.countryName}>
                      {getCountryName(item, locale)}
                    </Text>
                  </View>
                  <Text style={styles.rowDial}>{item.dialCode}</Text>
                </Pressable>
              );
            }}
          />
        </View>
      </AppBottomSheet>
    </>
  );
}
