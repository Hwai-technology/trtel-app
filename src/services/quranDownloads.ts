import { Platform } from "react-native";
import { Directory, File, Paths } from "expo-file-system";

import {
  buildSurahAudioUrl,
  type Reciter,
  type ReciterMoshaf,
} from "@/services/recitersApi";

export async function downloadSurahToDevice(
  reciter: Reciter,
  surahId: number,
  key: string,
  moshaf?: ReciterMoshaf,
): Promise<{ localUri: string; sizeBytes: number }> {
  const audioDir = new Directory(Paths.document, "quran-audio");
  if (!audioDir.exists) {
    audioDir.create({ intermediates: true, idempotent: true });
  }

  const destination = new File(audioDir, `${key}.mp3`);
  const url = buildSurahAudioUrl(reciter, surahId, moshaf);
  const downloaded = await File.downloadFileAsync(url, destination, {
    idempotent: true,
  });

  return {
    localUri: downloaded.uri,
    sizeBytes: downloaded.size ?? 0,
  };
}

export function deleteLocalSurahFile(localUri?: string) {
  if (!localUri || Platform.OS === "web") return;
  try {
    const f = new File(localUri);
    if (f.exists) f.delete();
  } catch {}
}

export function resolvePlayableUri(
  localUri: string | undefined,
  fallbackUrl: string,
): { uri: string; isOffline: boolean } {
  if (localUri && Platform.OS !== "web") {
    try {
      const f = new File(localUri);
      if (f.exists) {
        return { uri: localUri, isOffline: true };
      }
    } catch {}
  }
  return { uri: fallbackUrl, isOffline: false };
}
