import { Fragment, useState } from "react";
import { View, Text, TextInput, StyleSheet, useWindowDimensions } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type AppOtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  autoFocus?: boolean;
};

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export default function AppOtpInput({
  value,
  onChange,
  length = 6,
  autoFocus = false,
}: AppOtpInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  // بيحوّل الأرقام العربية لإنجليزية وبيشيل أي شي مو رقم
  const handleChange = (text: string) => {
    const digits = text
      .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
      .replace(/\D/g, "")
      .slice(0, length);

    onChange(digits);
  };

  const activeIndex = Math.min(value.length, length - 1);
  const middle = Math.floor(length / 2);

  return (
    <View style={styles.wrapper}>
      <View style={[styles.row, { gap: isCompact ? 6 : 10 }]}>
        {Array.from({ length }).map((_, index) => (
          <Fragment key={index}>
            {/* النقطة بين المجموعتين */}
            {index === middle && <View style={styles.dot} />}

            <View
              style={[
                styles.box,
                isFocused && index === activeIndex && styles.boxActive,
              ]}
            >
              <Text style={styles.digit}>{value[index] ?? ""}</Text>
            </View>
          </Fragment>
        ))}
      </View>

      {/* الحقل المخفي: فوق المربعات وبياخد اللمس والكتابة */}
      <TextInput
        value={value}
        onChangeText={handleChange}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus={autoFocus}
        caretHidden
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={styles.hiddenInput}
      />
    </View>
  );
}
