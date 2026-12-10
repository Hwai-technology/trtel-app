import { View, Text, Pressable, StyleSheet } from "react-native";

import { ChevronDown } from "lucide-react-native";
import { THEME } from "../../../constants/theme";
import { useTranslation } from "../../../context/SettingsContext";
import React, { useState } from "react";

import { styles } from "./styles";

type DropdownOption = {
  label: string;
  value: string;
};

type AppDropdownProps = {
  value: string;
  options: DropdownOption[];
  placeholder?: string;
  onSelect: (value: string) => void;
  icon?: React.ReactNode;
};

export default function AppDropdown({
  value,
  options,
  placeholder,
  onSelect,
  icon,
}: AppDropdownProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((option) => option.value === value);

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        style={[styles.container, isOpen && styles.focused]}
      >
        {icon && <View style={styles.icon}>{icon}</View>}

        <Text style={[styles.text, !selectedOption && styles.placeholder]}>
          {selectedOption?.label ?? placeholder ?? t("common.select")}
        </Text>

        <ChevronDown size={20} color={THEME.colors.textSecondary} />
      </Pressable>

      {isOpen && (
        <View style={styles.options}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => {
                onSelect(option.value);
                setIsOpen(false);
              }}
              style={styles.option}
            >
              <Text style={styles.optionText}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
