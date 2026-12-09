import { Pressable, View, StyleSheet } from "react-native";

import { THEME } from "../../constants/theme";

type AppSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
};

export default function AppSwitch({ value, onValueChange }: AppSwitchProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      hitSlop={8}
      style={[
        styles.track,
        value && styles.trackOn,
        // الدائرة عاليمين لما يكون شغّال، وعاليسار لما يكون مطفي
        { justifyContent: value ? "flex-end" : "flex-start" },
      ]}
    >
      <View style={styles.thumb} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 46,
    height: 26,
    borderRadius: 13,
    padding: 3,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D8D5CB",
  },
  trackOn: {
    backgroundColor: THEME.colors.primary,
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
});