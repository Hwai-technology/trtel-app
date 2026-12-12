import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { ChevronDown, Search, X } from "lucide-react-native";

import AppBottomSheet from "@/shared/ui/AppBottomSheet";
import AppInput from "@/shared/ui/AppInput";
import CountryFlag from "@/shared/ui/CountryFlag";
import {
  COUNTRIES,
  getCountryName,
  type CountryOption,
} from "@/constants/countries";
import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import { normalizeArabic } from "@/utils/arabic";

import { styles } from "./styles";

const BATCH_SIZE = 25;
const ROW_HEIGHT = 50;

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
  const { t, locale, rowDirection, textAlign } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  const filteredCountries = useMemo(() => {
    const q = normalizeArabic(query.trim().toLowerCase());
    if (!q) return COUNTRIES;
    const digitsOnly = q.replace(/^\+/, "");
    return COUNTRIES.filter(
      (c) =>
        normalizeArabic(c.nameAr).includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        (digitsOnly.length > 0 && c.dialCode.replace("+", "").includes(digitsOnly)) ||
        c.code.toLowerCase().includes(q),
    );
  }, [query]);

  const batchedCountries = useMemo(
    () => filteredCountries.slice(0, visibleCount),
    [filteredCountries, visibleCount],
  );

  const hasMore = visibleCount < filteredCountries.length;

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) =>
      prev < filteredCountries.length
        ? Math.min(prev + BATCH_SIZE, filteredCountries.length)
        : prev,
    );
  }, [filteredCountries.length]);

  const handleQueryChange = useCallback((next: string) => {
    setQuery(next);
    setVisibleCount(BATCH_SIZE);
  }, []);

  const handleOpenPicker = useCallback(() => {
    setVisibleCount(BATCH_SIZE);
    setPickerOpen(true);
  }, []);

  const handleClosePicker = useCallback(() => {
    setPickerOpen(false);
    setQuery("");
    setVisibleCount(BATCH_SIZE);
  }, []);

  const handleSelect = useCallback(
    (item: CountryOption) => {
      onSelectCountry(item);
      setPickerOpen(false);
      setQuery("");
      setVisibleCount(BATCH_SIZE);
    },
    [onSelectCountry],
  );

  const renderItem = useCallback(
    ({ item }: { item: CountryOption }) => {
      const active = item.code === country.code;
      return (
        <Pressable
          style={[
            styles.row,
            { flexDirection: rowDirection },
            active && styles.rowActive,
          ]}
          onPress={() => handleSelect(item)}
        >
          <View style={[styles.rowRight, { flexDirection: rowDirection }]}>
            <CountryFlag code={item.code} flag={item.flag} size={19} />
            <Text
              style={[styles.countryName, { textAlign }]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
            >
              {getCountryName(item, locale)}
            </Text>
          </View>
          <Text style={styles.rowDial}>{item.dialCode}</Text>
        </Pressable>
      );
    },
    [country.code, handleSelect, locale, rowDirection, textAlign],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<CountryOption> | null | undefined, index: number) => ({
      length: ROW_HEIGHT,
      offset: ROW_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <>
      <View style={[styles.wrapper, focused && styles.wrapperFocused]}>
        <Pressable style={styles.countryBtn} onPress={handleOpenPicker}>
          <CountryFlag code={country.code} flag={country.flag} size={18} />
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

      <AppBottomSheet visible={pickerOpen} onClose={handleClosePicker}>
        <View style={styles.sheetContainer}>
          <View style={[styles.sheetHeader, { flexDirection: rowDirection }]}>
            <Text style={[styles.sheetTitle, { textAlign }]}>
              {t("phone.selectCountry")}
            </Text>
            <Pressable onPress={handleClosePicker} hitSlop={8}>
              <X size={18} color={THEME.colors.textSecondary} />
            </Pressable>
          </View>

          <AppInput
            value={query}
            onChangeText={handleQueryChange}
            placeholder={t("phone.searchCountry")}
            icon={<Search size={18} color={THEME.colors.textSecondary} />}
          />

          <Text style={[styles.countHint, { textAlign }]}>
            {t("phone.showingCount", {
              shown: batchedCountries.length,
              total: filteredCountries.length,
            })}
          </Text>

          <FlatList
            data={batchedCountries}
            keyExtractor={(item) => item.code}
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={renderItem}
            getItemLayout={getItemLayout}
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            windowSize={5}
            removeClippedSubviews
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              hasMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={THEME.colors.primary} />
                </View>
              ) : undefined
            }
          />
        </View>
      </AppBottomSheet>
    </>
  );
}
