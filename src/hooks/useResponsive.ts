import { useWindowDimensions, type ViewStyle } from "react-native";

const COMPACT_WIDTH = 360;
const TABLET_WIDTH = 768;
const MAX_CONTENT_WIDTH = 600;
const MAX_AUTH_WIDTH = 480;

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isCompact = width < COMPACT_WIDTH;
  const isTablet = width >= TABLET_WIDTH;
  const isShortScreen = height < 700;

  const horizontalPadding = isCompact ? 14 : isTablet ? 24 : 20;

  const contentContainer: ViewStyle = {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    paddingHorizontal: horizontalPadding,
  };

  const authContainer: ViewStyle = {
    width: "100%",
    maxWidth: MAX_AUTH_WIDTH,
    alignSelf: "center",
    paddingHorizontal: horizontalPadding,
  };

  const clamp = (value: number, min: number, max: number) =>
    Math.min(Math.max(value, min), max);

  return {
    width,
    height,
    isCompact,
    isTablet,
    isShortScreen,
    horizontalPadding,
    maxContentWidth: MAX_CONTENT_WIDTH,
    contentContainer,
    authContainer,
    clamp,
  };
}
