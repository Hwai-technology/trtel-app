
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { THEME } from "../../../constants/theme";

import { styles } from "./styles";

export default function AppTasbeehCounter() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.count}>
        {count}
      </Text>

      <Pressable
        style={styles.counterButton}
        onPress={() => setCount((prev) => prev + 1)}
      >
        <Text style={styles.buttonText}>+</Text>
      </Pressable>
    </View>
  );
}
