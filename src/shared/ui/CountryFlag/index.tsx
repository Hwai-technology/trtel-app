import { Text, View, StyleSheet } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

type CountryFlagProps = {
  code: string;
  flag: string;
  size?: number;
};

/**
 * Renders the country flag.
 * For Syria ("SY"), renders the new official Syrian flag SVG
 * (Green – White – Black with 3 red 5-pointed stars) so Android/iOS OS fonts
 * never fall back to the outdated emoji glyph.
 */
export default function CountryFlag({
  code,
  flag,
  size = 20,
}: CountryFlagProps) {
  if (code.toUpperCase() === "SY") {
    const width = Math.round(size * 1.45);
    const height = Math.round(size * 0.96);
    return (
      <View style={[styles.svgWrap, { width, height }]}>
        <Svg width={width} height={height} viewBox="0 0 900 600">
          {/* Top green stripe */}
          <Rect x="0" y="0" width="900" height="200" fill="#007A3D" />
          {/* Middle white stripe */}
          <Rect x="0" y="200" width="900" height="200" fill="#FFFFFF" />
          {/* Bottom black stripe */}
          <Rect x="0" y="400" width="900" height="200" fill="#000000" />
          {/* 3 Red 5-pointed stars centered horizontally */}
          <Path
            d="M250,235 L265,281 L314,281 L274,310 L289,356 L250,328 L211,356 L226,310 L186,281 L235,281 Z"
            fill="#CE1126"
          />
          <Path
            d="M450,235 L465,281 L514,281 L474,310 L489,356 L450,328 L411,356 L426,310 L386,281 L435,281 Z"
            fill="#CE1126"
          />
          <Path
            d="M650,235 L665,281 L714,281 L674,310 L689,356 L650,328 L611,356 L626,310 L586,281 L635,281 Z"
            fill="#CE1126"
          />
        </Svg>
      </View>
    );
  }

  return (
    <Text style={[styles.emoji, { fontSize: size }]} allowFontScaling={false}>
      {flag}
    </Text>
  );
}

const styles = StyleSheet.create({
  svgWrap: {
    borderRadius: 3,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "rgba(0, 0, 0, 0.14)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  emoji: {
    lineHeight: 24,
    flexShrink: 0,
  },
});
