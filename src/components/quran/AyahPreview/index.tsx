import { View, Text, StyleSheet } from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

type AyahPreviewProps = {
  text: string;
};

export default function AyahPreview({ text }: AyahPreviewProps) {
  return (
    <View style={styles.box}>
      <Text style={styles.text} numberOfLines={4}>
        {`«${text}»`}
      </Text>
    </View>
  );
}
