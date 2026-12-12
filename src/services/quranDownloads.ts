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
  const url = buildSurahAudioUrl(reciter, surahId, moshaf);
  if (!url) {
    throw new Error("errors.recitationUnavailable");
  }

  const audioDir = new Directory(Paths.document, "quran-audio");
  if (!audioDir.exists) {
    audioDir.create({ intermediates: true, idempotent: true });
  }

  const destination = new File(audioDir, `${key}.mp3`);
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

export function isLocalAudioFileAvailable(localUri?: string): boolean {
  if (!localUri || Platform.OS === "web") return false;
  try {
    const f = new File(localUri);
    return f.exists;
  } catch {
    return false;
  }
}

export function resolvePlayableUri(
  localUri: string | undefined,
  fallbackUrl: string,
): { uri: string; isOffline: boolean } {
  if (localUri && isLocalAudioFileAvailable(localUri)) {
    return { uri: localUri, isOffline: true };
  }
  return { uri: fallbackUrl, isOffline: false };
}
