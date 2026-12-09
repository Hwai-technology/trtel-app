import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

import { THEME } from "@/constants/theme";
import { useResponsive } from "@/hooks/useResponsive";

type AppSplashScreenProps = {
  ready: boolean;
  onFinish: () => void;
};

function SubtleChevron() {
  return (
    <Svg width={36} height={12} viewBox="0 0 36 12" fill="none">
      <Path
        d="M2 10L10 2L18 10L26 2L34 10"
        stroke="rgba(255, 255, 255, 0.25)"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function AppSplashScreen({
  ready,
  onFinish,
}: AppSplashScreenProps) {
  const { width, clamp } = useResponsive();

  const containerOpacity = useRef(new Animated.Value(1)).current;
  const badgeOpacity = useRef(new Animated.Value(0)).current;
  const badgeScale = useRef(new Animated.Value(0.86)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(12)).current;
  const introDone = useRef(false);
  const fadingOut = useRef(false);

  const badgeWidth = Math.round(clamp(width * 0.44, 152, 204));
  const badgeHeight = Math.round(badgeWidth * 0.72);
  const leafRadius = Math.round(badgeWidth * 0.44);

  useEffect(() => {
    const intro = Animated.sequence([
      Animated.parallel([
        Animated.timing(badgeOpacity, {
          toValue: 1,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(badgeScale, {
          toValue: 1,
          friction: 7,
          tension: 50,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(taglineTranslateY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(1100),
    ]);

    intro.start(({ finished }) => {
      if (!finished) return;
      introDone.current = true;
      if (ready && !fadingOut.current) {
        fadingOut.current = true;
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 350,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }).start(({ finished: outFinished }) => {
          if (outFinished) onFinish();
        });
      }
    });

    return () => intro.stop();
  }, [
    badgeOpacity,
    badgeScale,
    containerOpacity,
    onFinish,
    ready,
    taglineOpacity,
    taglineTranslateY,
  ]);

  useEffect(() => {
    if (ready && introDone.current && !fadingOut.current) {
      fadingOut.current = true;
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 350,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onFinish();
      });
    }
  }, [containerOpacity, onFinish, ready]);

  return (
    <Animated.View
      style={[styles.overlay, { opacity: containerOpacity }]}
      pointerEvents="auto"
    >
      {/* Top-left decorative organic oval */}
      <View style={styles.topLeftOval}>
        <View style={styles.topLeftChevron}>
          <SubtleChevron />
        </View>
      </View>

      {/* Top-right decorative organic oval */}
      <View style={styles.topRightOval}>
        <View style={styles.topRightChevron}>
          <SubtleChevron />
        </View>
      </View>

      {/* Center leaf-shaped badge with Tarteel logo */}
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.leafBadge,
            {
              width: badgeWidth,
              height: badgeHeight,
              borderTopLeftRadius: leafRadius,
              borderBottomRightRadius: leafRadius,
              opacity: badgeOpacity,
              transform: [{ scale: badgeScale }],
            },
          ]}
        >
          <Image
            source={require("../assets/images/trtel_logo (1).png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.Text
          style={[
            styles.tagline,
            {
              opacity: taglineOpacity,
              transform: [{ translateY: taglineTranslateY }],
            },
          ]}
        >
          رفيقك في رحلتك مع القرآن
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: THEME.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    zIndex: 9999,
    elevation: 9999,
  },

  topLeftOval: {
    position: "absolute",
    top: -12,
    left: -46,
    width: 155,
    height: 175,
    borderRadius: 84,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    transform: [{ rotate: "-22deg" }],
  },
  topLeftChevron: {
    position: "absolute",
    top: 34,
    left: 62,
    transform: [{ rotate: "22deg" }],
  },

  topRightOval: {
    position: "absolute",
    top: 68,
    right: -52,
    width: 180,
    height: 215,
    borderRadius: 96,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    transform: [{ rotate: "24deg" }],
  },
  topRightChevron: {
    position: "absolute",
    top: 26,
    right: 68,
    transform: [{ rotate: "-24deg" }],
  },

  center: {
    alignItems: "center",
    gap: 24,
    paddingHorizontal: THEME.spacing.xl,
  },

  leafBadge: {
    backgroundColor: THEME.colors.background,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 16,
    ...THEME.shadows.medium,
  },

  logo: {
    width: "86%",
    height: "86%",
  },

  tagline: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 16,
    lineHeight: 26,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
