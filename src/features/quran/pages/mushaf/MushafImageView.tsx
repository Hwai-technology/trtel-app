import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";

import { THEME } from "@/constants/theme";
import { useTranslation } from "@/context/SettingsContext";
import {
  getCachedMushafPageUriSync,
  prefetchAdjacentMushafPages,
  resolveMushafPageImage,
} from "@/services/mushafPageImageCache";

interface MushafImageViewProps {
  pageNumber: number;
  onToggleChrome: () => void;
  onLongPressPage: () => void;
}

export default function MushafImageView({
  pageNumber,
  onToggleChrome,
  onLongPressPage,
}: MushafImageViewProps) {
  const { t } = useTranslation();
  const [imageUri, setImageUri] = useState<string | null>(() =>
    getCachedMushafPageUriSync(pageNumber),
  );
  const [loading, setLoading] = useState<boolean>(() => !imageUri);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const loadPageImage = useCallback(async () => {
    const immediate = getCachedMushafPageUriSync(pageNumber);
    if (immediate) {
      setImageUri(immediate);
      setLoading(false);
      setFailed(false);
      prefetchAdjacentMushafPages(pageNumber);
      return;
    }

    setImageUri(null);
    setLoading(true);
    setFailed(false);
    try {
      const result = await resolveMushafPageImage(pageNumber);
      setImageUri(result.uri);
      setFailed(false);
      prefetchAdjacentMushafPages(pageNumber);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [pageNumber]);

  useEffect(() => {
    let active = true;
    const immediate = getCachedMushafPageUriSync(pageNumber);
    if (immediate) {
      setImageUri(immediate);
      setLoading(false);
      setFailed(false);
      prefetchAdjacentMushafPages(pageNumber);
      return;
    }

    setImageUri(null);
    setLoading(true);
    setFailed(false);

    resolveMushafPageImage(pageNumber)
      .then((result) => {
        if (!active) return;
        setImageUri(result.uri);
        setLoading(false);
        setFailed(false);
        prefetchAdjacentMushafPages(pageNumber);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
        setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [pageNumber, attempt]);

  return (
    <Pressable
      style={styles.pageCanvas}
      onPress={onToggleChrome}
      onLongPress={onLongPressPage}
      delayLongPress={380}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          style={styles.pageImage}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={100}
          onError={() => {
            setImageUri(null);
            setFailed(true);
          }}
        />
      ) : loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.stateText}>{t("quran.loadingPage")}</Text>
        </View>
      ) : failed ? (
        <View style={styles.stateWrap}>
          <Text style={styles.stateText}>{t("errors.mushafLoadFailed")}</Text>
          <Pressable
            style={styles.retryBtn}
            onPress={() => {
              setAttempt((prev) => prev + 1);
              void loadPageImage();
            }}
          >
            <Text style={styles.retryText}>{t("common.retry")}</Text>
          </Pressable>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pageCanvas: {
    flex: 1,
    width: "100%",
    backgroundColor: "#FDF9EF",
    paddingHorizontal: 2,
    paddingVertical: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  pageImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  stateWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 24,
  },
  stateText: {
    fontFamily: THEME.typography.fontFamily.medium,
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: THEME.colors.primary,
  },
  retryText: {
    fontFamily: THEME.typography.fontFamily.bold,
    fontSize: 13,
    color: "#FFFFFF",
  },
});
